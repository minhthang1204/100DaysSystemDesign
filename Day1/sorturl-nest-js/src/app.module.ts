import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';

import { Url, UrlSchema }            from './models/url.schema';
import { RedisProvider }             from './config/redis.provider';
import { UrlController }             from './controllers/url.controller';
import { UrlService }                from './services/url.services';
import { IdGeneratorService }        from './services/id-generator.service';
import { KafkaProducerService }      from './kafka/kafka-producer.service';
import { KafkaConsumerService }      from './kafka/kafka-consumer.service';

@Module({
  imports: [
    // Config — load .env
    ConfigModule.forRoot({ isGlobal: true }),

    // MongoDB
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URI', 'mongodb://localhost:27017/url_shortener'),
      }),
    }),
    MongooseModule.forFeature([{ name: Url.name, schema: UrlSchema }]),

    // Rate limiting — @Throttle decorator driven
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [{
          ttl:   config.get<number>('RATE_LIMIT_TTL', 60) * 1000,
          limit: config.get<number>('RATE_LIMIT_MAX', 10),
        }],
      }),
    }),

    // Cron / interval
    ScheduleModule.forRoot(),
  ],
  controllers: [UrlController],
  providers: [
    RedisProvider,
    UrlService,
    IdGeneratorService,
    KafkaProducerService,
    KafkaConsumerService,
  ],
})
export class AppModule {}