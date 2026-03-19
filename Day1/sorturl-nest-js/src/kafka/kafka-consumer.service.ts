import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Kafka, Consumer } from 'kafkajs';
import { Interval } from '@nestjs/schedule';
import { Url, UrlDocument } from '../models/url.schema';

@Injectable()
export class KafkaConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private consumer: Consumer;
  private readonly topic: string;

  // Accumulator: shortCode → count
  private clickBuffer = new Map<string, number>();

  constructor(
    private config: ConfigService,
    @InjectModel(Url.name) private urlModel: Model<UrlDocument>,
  ) {
    const kafka = new Kafka({
      clientId: 'url-shortener-consumer',
      brokers: this.config
        .get<string>('KAFKA_BROKERS', 'localhost:9092')
        .split(','),
    });
    this.consumer = kafka.consumer({ groupId: 'url-analytics-group' });
    this.topic = this.config.get<string>('KAFKA_TOPIC', 'url-clicks');
  }

  async onModuleInit() {
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: this.topic, fromBeginning: false });

    await this.consumer.run({
      eachMessage: async ({ message }) => {
        try {
          // Fix: guard null trước khi toString()
          if (!message.value) return;
          const { shortCode } = JSON.parse(message.value.toString());
          this.clickBuffer.set(
            shortCode,
            (this.clickBuffer.get(shortCode) ?? 0) + 1,
          );
        } catch (e) {
          this.logger.warn(`Bad message: ${e.message}`);
        }
      },
    });

    this.logger.log('Kafka consumer connected');
  }

  // Flush mỗi 5 giây — bulkWrite thay vì N individual updates
  @Interval(5_000)
  async flushClickCounts() {
    if (this.clickBuffer.size === 0) return;

    const snapshot = new Map(this.clickBuffer);
    this.clickBuffer.clear();

    const ops = Array.from(snapshot.entries()).map(([shortCode, count]) => ({
      updateOne: {
        filter: { shortCode },
        update: { $inc: { clickCount: count } },
      },
    }));

    try {
      await this.urlModel.bulkWrite(ops, { ordered: false });
      this.logger.log(`Flushed ${snapshot.size} short codes to MongoDB`);
    } catch (err) {
      this.logger.error(`Flush failed: ${err.message}`);
      // Re-add về buffer để flush lần sau
      snapshot.forEach((count, code) => {
        this.clickBuffer.set(code, (this.clickBuffer.get(code) ?? 0) + count);
      });
    }
  }

  async onModuleDestroy() {
    await this.flushClickCounts(); // flush trước khi shutdown
    await this.consumer.disconnect();
  }
}
