import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

export const RedisProvider: Provider = {
  provide: REDIS_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const client = new Redis({
      host: config.get<string>('REDIS_HOST', 'localhost'),
      port: config.get<number>('REDIS_PORT', 6379),
      retryStrategy: (times) => Math.min(times * 100, 3000),
    });
    client.on('connect', () => console.log('[Redis] Connected'));
    client.on('error',   (err) => console.error('[Redis] Error:', err.message));
    return client;
  },
};

// Decorator helper
import { Inject } from '@nestjs/common';
export const InjectRedis = () => Inject(REDIS_CLIENT);