import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { prisma } from '../config/db';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.register(req.body);
      res.json({ success: true, data: { message: 'Check your email' } });
    } catch (error: any) {
      if (error.message.includes('already taken')) {
        return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: error.message } });
      }
      next(error);
    }
  }

  static async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AuthService.verifyEmail(req.body.token, req.ip, req.headers['user-agent']);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: error.message } });
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AuthService.login(req.body.email, req.body.password, req.ip, req.headers['user-agent']);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(401).json({ success: false, error: { code: 'AUTH_FAILED', message: error.message } });
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AuthService.refresh(req.body.refreshToken, req.ip, req.headers['user-agent']);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(401).json({ success: false, error: { code: 'AUTH_FAILED', message: error.message } });
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        await AuthService.logout(authHeader.split(' ')[1]);
      }
      res.json({ success: true, data: { message: 'Logged out' } });
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.forgotPassword(req.body.email);
      res.json({ success: true, data: { message: 'If email exists, a reset link was sent.' } });
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.resetPassword(req.body.token, req.body.newPassword);
      res.json({ success: true, data: { message: 'Password reset successful' } });
    } catch (error: any) {
      res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: error.message } });
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction) {
    res.json({ success: true, data: req.user });
  }

  static async onboarding(req: Request, res: Response, next: NextFunction) {
    try {
      const { ml_level, domains_of_interest } = req.body;
      const updated = await prisma.user.update({
        where: { id: req.user!.id },
        data: { mlLevel: ml_level, domainsOfInterest: domains_of_interest, onboardingComplete: true }
      });
      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }

  static async resendVerification(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.resendVerification(req.body.email);
      res.json({ success: true, data: { message: 'If that email exists and is unverified, a new link was sent.' } });
    } catch (error) {
      next(error);
    }
  }
}

