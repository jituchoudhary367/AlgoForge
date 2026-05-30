import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { ZodError } from 'zod';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error: ${err.message}`, { stack: err.stack, path: req.path, method: req.method });

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: err.errors,
        requestId: req.headers['x-request-id']
      }
    });
  }

  if (err.name === 'UnauthorizedError' || err.message === 'Authentication required') {
     return res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required',
        requestId: req.headers['x-request-id']
      }
     });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      code: statusCode === 500 ? 'SERVER_ERROR' : err.code || 'UNKNOWN_ERROR',
      message: process.env.NODE_ENV === 'production' && statusCode === 500 ? 'Internal Server Error' : message,
      requestId: req.headers['x-request-id']
    }
  });
};
