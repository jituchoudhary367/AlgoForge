import Redis from 'ioredis';
import { logger } from './logger';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const isLocal = redisUrl.includes('localhost') || redisUrl.includes('127.0.0.1');

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
  ...(isLocal ? {} : { tls: { rejectUnauthorized: false } })
});
try {
  redis.on('connect', () => logger.info('Redis Connected'));
  redis.on('error', (err) => logger.error('Redis Error', err));
} catch (err) {
  logger.warn('Redis unavailable');
}