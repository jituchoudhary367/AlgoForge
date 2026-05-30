import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class UsersController {
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { username: req.params.username },
        select: { id: true, name: true, username: true, email: true, avatarUrl: true, bio: true, skills: true, mlLevel: true, githubUrl: true, createdAt: true }
      });
      if (!user) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
      
      const isOwner = req.user && req.user.id === user.id;
      if (!isOwner) {
        delete (user as any).email;
      }
      
      const publicProjects = await prisma.project.findMany({
        where: { userId: user.id, visibility: 'public', status: 'active' },
        take: 10,
        orderBy: { upvoteCount: 'desc' }
      });

      res.json({ success: true, data: { ...user, avatar: user.avatarUrl, projects: publicProjects } });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, bio, skills, githubUrl } = req.body;
      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: { name, bio, skills, githubUrl }
      });
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  static async getActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const activity = await prisma.activityLog.findMany({
        where: { userId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        take: 100
      });
      res.json({ success: true, data: activity });
    } catch (error) {
      next(error);
    }
  }

  static async uploadAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      const file = (req as any).file;
      if (!file) {
        return res.status(400).json({ success: false, error: { code: 'NO_FILE', message: 'No file uploaded' } });
      }

      // In production, upload to S3/GCS via StorageService and store the URL.
      // For now, store a placeholder URL based on user ID.
      const avatarUrl = `/api/users/${req.user!.id}/avatar`;

      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: { avatarUrl }
      });

      res.json({ success: true, data: { avatarUrl: user.avatarUrl } });
    } catch (error) {
      next(error);
    }
  }
}

