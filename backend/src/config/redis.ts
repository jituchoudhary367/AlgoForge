import Redis from 'ioredis';
import { logger } from './logger';

export let redis: Redis | null = null;

if (process.env.REDIS_URL) {
  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
  });

  redis.on('connect', () => {
    logger.info('Redis Connected');
  });

  redis.on('error', (err) => {
    logger.error('Redis Error', err);
  });
} else {
  logger.warn('REDIS_URL not configured. Redis disabled.');
}