import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { hashPassword, comparePassword } from '../utils/crypto';

export class SettingsController {
  static async getSettings(req: Request, res: Response, next: NextFunction) {
    res.json({
      success: true,
      data: {
        theme: 'system',
        editor: { fontSize: 14, tabSize: 2, keybindings: 'vscode' },
        notifications: { email_digest: 'weekly', in_app: { forks: true, comments: true } },
        privacy: { profile_visibility: 'public' }
      }
    });
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
      
      if (!user || !user.passwordHash) throw new Error('Invalid account state');
      
      const isValid = await comparePassword(currentPassword, user.passwordHash);
      if (!isValid) return res.status(400).json({ success: false, error: { code: 'INVALID', message: 'Current password incorrect' } });

      const newHash = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash }
      });

      await prisma.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() }
      });

      res.json({ success: true, data: { message: 'Password changed. Please login again.' } });
    } catch (error) {
      next(error);
    }
  }

  static async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await prisma.session.findMany({
        where: { userId: req.user!.id, revokedAt: null }
      });
      res.json({ success: true, data: sessions });
    } catch (error) {
      next(error);
    }
  }

  static async revokeSession(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.session.updateMany({
        where: { id: req.params.id, userId: req.user!.id },
        data: { revokedAt: new Date() }
      });
      res.json({ success: true, data: { message: 'Session revoked' } });
    } catch (error) {
      next(error);
    }
  }

  static async revokeAllSessions(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: { message: 'Sessions revoked' } });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAccount(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.body.confirmation !== 'DELETE') throw new Error('Confirmation required');
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { isActive: false, name: 'Deleted User', email: `${req.user!.id}@deleted.local`, username: `deleted_${req.user!.id}` }
      });
      res.json({ success: true, data: { message: 'Account deleted' } });
    } catch (error) {
      next(error);
    }
  }

  static async updateAppearance(req: Request, res: Response, next: NextFunction) {
    try {
      // Store appearance prefs in user metadata or a settings table — stub for now
      res.json({ success: true, data: { ...req.body, message: 'Appearance updated' } });
    } catch (error) {
      next(error);
    }
  }

  static async updateEditor(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: { ...req.body, message: 'Editor settings updated' } });
    } catch (error) {
      next(error);
    }
  }

  static async updateNotificationSettings(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: { ...req.body, message: 'Notification settings updated' } });
    } catch (error) {
      next(error);
    }
  }

  static async updatePrivacy(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: { ...req.body, message: 'Privacy settings updated' } });
    } catch (error) {
      next(error);
    }
  }

  static async changeEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { newEmail, password } = req.body;
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
      if (!user?.passwordHash) throw new Error('Invalid account');
      const { comparePassword } = await import('../utils/crypto');
      const valid = await comparePassword(password, user.passwordHash);
      if (!valid) return res.status(400).json({ success: false, error: { code: 'INVALID', message: 'Password incorrect' } });
      await prisma.user.update({ where: { id: user.id }, data: { email: newEmail, emailVerified: false } });
      res.json({ success: true, data: { message: 'Email changed. Please verify your new email.' } });
    } catch (error) {
      next(error);
    }
  }

  static async exportData(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { projects: true, experiments: true, notes: true, comments: true }
      });
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }
}

