import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redis } from '../config/redis';

const createLimiter = (windowMs: number, max: number) => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: (...args: string[]) => redis.call(args[0], ...args.slice(1)) as any,
    }),
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests, please try again later.',
          requestId: req.headers['x-request-id']
        }
      });
    }
  });
};

export const authLimiter = createLimiter(15 * 60 * 1000, 10); // 10 per 15 min
export const apiLimiter = createLimiter(60 * 1000, 100); // 100 per 1 min
export const executionLimiter = createLimiter(60 * 60 * 1000, 20); // 20 per 1 hour
export const searchLimiter = createLimiter(60 * 1000, 30); // 30 per 1 min
export const exportLimiter = createLimiter(24 * 60 * 60 * 1000, 1); // 1 per 24 hours
