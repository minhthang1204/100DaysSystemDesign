import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducerService implements OnModuleInit {
  private readonly logger = new Logger(KafkaProducerService.name);
  private producer: Producer;
  private readonly topic: string;

  constructor(private config: ConfigService) {
    const kafka = new Kafka({
      clientId: 'url-shortener-nestjs',
      brokers: this.config.get<string>('KAFKA_BROKERS', 'localhost:9092').split(','),
    });
    this.producer = kafka.producer();
    this.topic    = this.config.get<string>('KAFKA_TOPIC', 'url-clicks');
  }

  async onModuleInit() {
    await this.producer.connect();
    this.logger.log('Kafka producer connected');
  }

  // Fire-and-forget — không throw để tránh block redirect
  publishClickEvent(shortCode: string): void {
    const payload = JSON.stringify({ shortCode, timestamp: Date.now() });
    this.producer
      .send({ topic: this.topic, messages: [{ key: shortCode, value: payload }] })
      .catch(err => this.logger.warn(`Failed to publish click event: ${err.message}`));
  }
}