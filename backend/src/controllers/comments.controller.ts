import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class CommentsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const comment = await prisma.comment.create({
        data: {
          projectId: req.params.projectId,
          userId: req.user!.id,
          sectionType: req.body.sectionType,
          blockRef: req.body.blockRef,
          body: req.body.body,
          parentId: req.body.parentId
        }
      });
      res.status(201).json({ success: true, data: comment });
    } catch (error) {
      next(error);
    }
  }

  static async getComments(req: Request, res: Response, next: NextFunction) {
    try {
      const comments = await prisma.comment.findMany({
        where: { projectId: req.params.projectId, parentId: null },
        include: {
          user: { select: { name: true, avatarUrl: true } },
          replies: { include: { user: { select: { name: true, avatarUrl: true } } } }
        }
      });
      res.json({ success: true, data: comments });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.comment.delete({ where: { id: req.params.commentId } });
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const comment = await prisma.comment.update({
        where: { id: req.params.commentId },
        data: { body: req.body.body }
      });
      res.json({ success: true, data: comment });
    } catch (error) {
      next(error);
    }
  }

  static async resolve(req: Request, res: Response, next: NextFunction) {
    try {
      const comment = await prisma.comment.update({
        where: { id: req.params.commentId },
        data: { isResolved: true, resolvedBy: req.user!.id }
      });
      res.json({ success: true, data: comment });
    } catch (error) {
      next(error);
    }
  }
}

