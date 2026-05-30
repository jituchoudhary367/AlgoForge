import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class LearningPathsController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const paths = await prisma.learningPath.findMany({
        where: { isOfficial: true },
        orderBy: { createdAt: 'desc' }
      });
      res.json({ success: true, data: paths });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const path = await prisma.learningPath.findUnique({
        where: { id: req.params.id }
      });
      if (!path) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
      res.json({ success: true, data: path });
    } catch (error) {
      next(error);
    }
  }

  static async updateProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { completedStepIndex } = req.body;
      const progress = await prisma.learningProgress.upsert({
        where: { userId_pathId: { userId: req.user!.id, pathId: req.params.id } },
        update: {
          completedSteps: [completedStepIndex],
          lastStepAt: new Date()
        },
        create: {
          userId: req.user!.id,
          pathId: req.params.id,
          completedSteps: [completedStepIndex],
          lastStepAt: new Date()
        }
      });
      res.json({ success: true, data: progress });
    } catch (error) {
      next(error);
    }
  }

  static async getProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const progress = await prisma.learningProgress.findUnique({
        where: { userId_pathId: { userId: req.user!.id, pathId: req.params.id } }
      });
      res.json({ success: true, data: progress || { completedSteps: [] } });
    } catch (error) {
      next(error);
    }
  }
}
