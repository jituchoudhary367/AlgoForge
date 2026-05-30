import Redis from 'ioredis';
import { logger } from './logger';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const isLocal = redisUrl.includes('localhost') || redisUrl.includes('127.0.0.1');

export const redis = new Redis(redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: null,
  ...(isLocal ? {} : { tls: { rejectUnauthorized: false } })
});

redis.on('error', (err) => logger.error('Redis Client Error', err));
redis.on('connect', () => logger.info('Redis Client Connected'));

export const connectRedis = async () => {
  if (redis.status === 'ready') {
    return;
  }

  await redis.connect();
};
