import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectRedis } from '../config/redis.provider';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { Url, UrlDocument } from '../models/url.schema';
import { IdGeneratorService } from './id-generator.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class UrlService {
  private readonly logger   = new Logger(UrlService.name);
  private readonly cacheTtl: number;
  private readonly CACHE_PREFIX = 'url:';

  constructor(
    @InjectModel(Url.name) private urlModel: Model<UrlDocument>,
    @InjectRedis() private redis: Redis,
    private idGenerator: IdGeneratorService,
    private kafkaProducer: KafkaProducerService,
    private config: ConfigService,
  ) {
    this.cacheTtl = this.config.get<number>('CACHE_TTL', 86400);
  }

  // ── Shorten ─────────────────────────────────────────────────────────────────

  async createShortUrl(originalUrl: string): Promise<string> {
    // 1. Dedup
    const existing = await this.urlModel.findOne({ originalUrl }).select('shortCode').lean();
    if (existing) return existing.shortCode;

    // 2. Snowflake → Base62
    const shortCode = this.idGenerator.nextCode();

    // 3. Persist MongoDB
    await this.urlModel.create({ shortCode, originalUrl });

    // 4. Warm cache
    await this.redis.set(`${this.CACHE_PREFIX}${shortCode}`, originalUrl, 'EX', this.cacheTtl);

    return shortCode;
  }

  // ── Resolve ─────────────────────────────────────────────────────────────────

  async resolveShortUrl(shortCode: string): Promise<string | null> {
    const cacheKey = `${this.CACHE_PREFIX}${shortCode}`;

    // 1. Cache hit
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      this.kafkaProducer.publishClickEvent(shortCode);
      return cached;
    }

    // 2. Cache miss → MongoDB
    const doc = await this.urlModel.findOne({ shortCode }).select('originalUrl').lean();
    if (!doc) return null;

    // 3. Write back
    await this.redis.set(cacheKey, doc.originalUrl, 'EX', this.cacheTtl);

    // 4. Analytics
    this.kafkaProducer.publishClickEvent(shortCode);

    return doc.originalUrl;
  }

  // ── Stats ───────────────────────────────────────────────────────────────────

  async getStats(shortCode: string) {
    return this.urlModel
      .findOne({ shortCode })
      .select('shortCode originalUrl createdAt clickCount')
      .lean();
  }
}