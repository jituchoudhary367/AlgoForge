import { Request, Response, NextFunction } from 'express';
import { CollaborationService } from '../services/collaboration.service';
import { prisma } from '../config/db';


export class CollaboratorsController {
  static async invite(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await CollaborationService.invite(req.params.projectId, req.user!.id, req.body.email, req.body.role);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'ERROR', message: error.message } });
    }
  }

  static async getCollaborators(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await CollaborationService.getCollaborators(req.params.projectId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  static async removeCollaborator(req: Request, res: Response, next: NextFunction) {
    try {
      await CollaborationService.removeCollaborator(req.params.projectId, req.params.userId, req.user!.id);
      res.json({ success: true, data: { message: 'Removed' } });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async acceptInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await CollaborationService.acceptInvite(req.params.token, req.user!.id);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'INVALID', message: error.message } });
    }
  }

  static async getPendingChanges(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await CollaborationService.getPendingChanges(req.params.projectId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  static async approveChange(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await CollaborationService.approveChange(req.params.changeId, req.user!.id);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async updateRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { role } = req.body;
      const data = await prisma.projectCollaborator.updateMany({
        where: { projectId: req.params.projectId, userId: req.params.userId },
        data: { role }
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  static async getInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const invite = await prisma.projectCollaborator.findUnique({
        where: { inviteToken: req.params.token },
        include: { project: { select: { title: true, description: true } } }
      });
      if (!invite || invite.status !== 'pending') {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Invalid or expired invite' } });
      }
      res.json({ success: true, data: invite });
    } catch (error) {
      next(error);
    }
  }

  static async rejectInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const invite = await prisma.projectCollaborator.findUnique({ where: { inviteToken: req.params.token } });
      if (!invite || invite.status !== 'pending') {
        return res.status(400).json({ success: false, error: { code: 'INVALID', message: 'Invalid or expired token' } });
      }
      await prisma.projectCollaborator.update({
        where: { id: invite.id },
        data: { status: 'rejected', inviteToken: null }
      });
      res.json({ success: true, data: { message: 'Invite rejected' } });
    } catch (error) {
      next(error);
    }
  }
}

