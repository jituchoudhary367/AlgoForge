import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class TagsController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const tags = await prisma.tag.findMany({ orderBy: { projectCount: 'desc' } });
      res.json({ success: true, data: tags });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const tag = await prisma.tag.findUnique({ where: { slug: req.params.slug } });
      if (!tag) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
      res.json({ success: true, data: tag });
    } catch (error) {
      next(error);
    }
  }
}
