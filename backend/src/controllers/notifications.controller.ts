import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';

export class NotificationsController {
  static async getNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      const { unread_only, page = '1', limit = '20' } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const take = Number(limit);

      const where: any = { userId: req.user!.id };
      if (unread_only === 'true') where.isRead = false;

      const notifications = await prisma.notification.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' }
      });
      res.json({ success: true, data: notifications });
    } catch (error) {
      next(error);
    }
  }

  static async readAll(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.notification.updateMany({
        where: { userId: req.user!.id, isRead: false },
        data: { isRead: true }
      });
      res.json({ success: true, data: { message: 'Marked all as read' } });
    } catch (error) {
      next(error);
    }
  }

  static async readOne(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.notification.update({
        where: { id: req.params.id },
        data: { isRead: true }
      });
      res.json({ success: true, data: { message: 'Marked as read' } });
    } catch (error) {
      next(error);
    }
  }
}
