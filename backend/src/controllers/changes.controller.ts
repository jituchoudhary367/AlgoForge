import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class ChangesController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const changes = await prisma.pendingChange.findMany({
        where: { projectId: req.params.projectId },
        include: { proposedBy: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' }
      });
      res.json({ success: true, data: changes });
    } catch (error) {
      next(error);
    }
  }

  static async propose(req: Request, res: Response, next: NextFunction) {
    try {
      const { sectionId, changeType, originalContent, proposedContent, diff } = req.body;
      const change = await prisma.pendingChange.create({
        data: {
          projectId: req.params.projectId,
          sectionId,
          proposedById: req.user!.id,
          changeType,
          originalContent,
          proposedContent,
          diff,
          status: 'pending'
        }
      });
      res.status(201).json({ success: true, data: change });
    } catch (error) {
      next(error);
    }
  }

  static async approve(req: Request, res: Response, next: NextFunction) {
    try {
      const change = await prisma.pendingChange.update({
        where: { id: req.params.changeId },
        data: {
          status: 'approved',
          reviewedById: req.user!.id,
          reviewedAt: new Date(),
          reviewNote: req.body.note
        }
      });
      res.json({ success: true, data: change });
    } catch (error) {
      next(error);
    }
  }

  static async reject(req: Request, res: Response, next: NextFunction) {
    try {
      const change = await prisma.pendingChange.update({
        where: { id: req.params.changeId },
        data: {
          status: 'rejected',
          reviewedById: req.user!.id,
          reviewedAt: new Date(),
          reviewNote: req.body.note
        }
      });
      res.json({ success: true, data: change });
    } catch (error) {
      next(error);
    }
  }
}
