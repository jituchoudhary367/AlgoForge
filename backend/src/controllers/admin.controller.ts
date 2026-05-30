import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class AdminController {
  static async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const [users, projects, experiments, pendingChanges, sessions] = await Promise.all([
        prisma.user.count(),
        prisma.project.count(),
        prisma.experiment.count(),
        prisma.pendingChange.count({ where: { status: 'pending' } }),
        prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: new Date() } } })
      ]);
      res.json({ success: true, data: { users, projects, experiments, pendingChanges, sessions } });
    } catch (error) {
      next(error);
    }
  }

  static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.update({
        where: { id: req.params.id },
        data: req.body
      });
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.user.delete({ where: { id: req.params.id } });
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (error) {
      next(error);
    }
  }

  static async getProjects(req: Request, res: Response, next: NextFunction) {
    try {
      const projects = await prisma.project.findMany({ orderBy: { createdAt: 'desc' } });
      res.json({ success: true, data: projects });
    } catch (error) {
      next(error);
    }
  }

  static async updateProject(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await prisma.project.update({
        where: { id: req.params.id },
        data: req.body
      });
      res.json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  }

  static async getPendingChanges(req: Request, res: Response, next: NextFunction) {
    try {
      const changes = await prisma.pendingChange.findMany({
        where: { status: 'pending' },
        include: { proposedBy: true, project: true }
      });
      res.json({ success: true, data: changes });
    } catch (error) {
      next(error);
    }
  }

  static async approvePendingChange(req: Request, res: Response, next: NextFunction) {
    try {
      const change = await prisma.pendingChange.update({
        where: { id: req.params.changeId },
        data: { status: 'approved', reviewedById: req.user!.id, reviewedAt: new Date(), reviewNote: req.body.note }
      });
      res.json({ success: true, data: change });
    } catch (error) {
      next(error);
    }
  }

  static async rejectPendingChange(req: Request, res: Response, next: NextFunction) {
    try {
      const change = await prisma.pendingChange.update({
        where: { id: req.params.changeId },
        data: { status: 'rejected', reviewedById: req.user!.id, reviewedAt: new Date(), reviewNote: req.body.note }
      });
      res.json({ success: true, data: change });
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLog(req: Request, res: Response, next: NextFunction) {
    try {
      const logs = await prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100
      });
      res.json({ success: true, data: logs });
    } catch (error) {
      next(error);
    }
  }

  static async createTag(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, slug, category, description } = req.body;
      const tag = await prisma.tag.create({ data: { name, slug, category, description } });
      res.status(201).json({ success: true, data: tag });
    } catch (error) {
      next(error);
    }
  }

  static async updateTag(req: Request, res: Response, next: NextFunction) {
    try {
      const tag = await prisma.tag.update({ where: { id: req.params.tagId }, data: req.body });
      res.json({ success: true, data: tag });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTag(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.tag.delete({ where: { id: req.params.tagId } });
      res.json({ success: true, data: { message: 'Tag deleted' } });
    } catch (error) {
      next(error);
    }
  }

  static async createLearningPath(req: Request, res: Response, next: NextFunction) {
    try {
      const lp = await prisma.learningPath.create({
        data: { ...req.body, createdBy: req.user!.id }
      });
      res.status(201).json({ success: true, data: lp });
    } catch (error) {
      next(error);
    }
  }

  static async updateLearningPath(req: Request, res: Response, next: NextFunction) {
    try {
      const lp = await prisma.learningPath.update({ where: { id: req.params.pathId }, data: req.body });
      res.json({ success: true, data: lp });
    } catch (error) {
      next(error);
    }
  }
}

