import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class ExploreController {
  static async getExplore(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, difficulty, sort = 'popular', page = '1', limit = '10' } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const take = Number(limit);

      const where: any = { OR: [{ visibility: 'public' }, { isCommunity: true }], status: 'active' };
      if (category) where.category = { contains: String(category), mode: 'insensitive' };
      if (difficulty) where.difficulty = difficulty;

      let orderBy: any = { createdAt: 'desc' };
      if (sort === 'popular') orderBy = { upvoteCount: 'desc' };
      if (sort === 'most_forked') orderBy = { forkCount: 'desc' };

      const projects = await prisma.project.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { user: { select: { name: true, username: true, avatarUrl: true } } }
      });

      res.json({ success: true, data: projects });
    } catch (error) {
      next(error);
    }
  }

  static async getExploreProject(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await prisma.project.findUnique({
        where: { slug: req.params.slug },
        include: {
          sections: true,
          collaborators: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
          experiments: true,
          visualizations: true,
          notes: true,
          user: { select: { name: true, username: true, avatarUrl: true } }
        }
      });

      if (!project || (project.visibility === 'private' && !project.isCommunity)) {
         return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
      }

      await prisma.project.update({ where: { id: project.id }, data: { viewCount: { increment: 1 } } });

      res.json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  }

  static async getTrending(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit = '10' } = req.query;
      const projects = await prisma.project.findMany({
        where: { OR: [{ visibility: 'public' }, { isCommunity: true }], status: 'active' },
        orderBy: [{ upvoteCount: 'desc' }, { viewCount: 'desc' }],
        take: Number(limit),
        include: { user: { select: { name: true, username: true, avatarUrl: true } } }
      });
      res.json({ success: true, data: projects });
    } catch (error) {
      next(error);
    }
  }

  static async getExploreTags(req: Request, res: Response, next: NextFunction) {
    try {
      const tags = await prisma.tag.findMany({
        orderBy: { projectCount: 'desc' },
        take: 50
      });
      res.json({ success: true, data: tags });
    } catch (error) {
      next(error);
    }
  }
}

