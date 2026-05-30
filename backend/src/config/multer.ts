import { Request, Response, NextFunction } from 'express';
import express from 'express';

/**
 * Minimal upload middleware that uses express.raw() to parse the request body
 * as a Buffer. Compatible with the `uploadMiddleware.single(field)` call signature.
 *
 * To fully support multipart/form-data uploads, install multer:
 *   npm install multer @types/multer
 * and replace this file with the standard multer configuration.
 */
const rawParser = express.raw({ type: 'image/*', limit: '5mb' });

export const uploadMiddleware = {
  single: (_fieldName: string) =>
    (req: Request, res: Response, next: NextFunction) => {
      rawParser(req, res, (err) => {
        if (err) return next(err);
        // Expose as req.file compatible object if body is a Buffer
        if (Buffer.isBuffer(req.body)) {
          (req as any).file = {
            buffer: req.body,
            mimetype: req.headers['content-type'] || 'application/octet-stream',
            originalname: 'upload',
          };
          req.body = undefined;
        }
        next();
      });
    },
};
