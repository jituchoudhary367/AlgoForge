import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function requireContentPermission(scope: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ success: false, error: { code: 'AUTH_REQUIRED' } });
    }

    // admin always passes
    if (user.role === 'admin') {
      return next();
    }

    // check ContentPermission table
    const permission = await prisma.contentPermission.findFirst({
      where: {
        userId: user.id,
        scope: scope,
        isActive: true,
        revokedAt: null
      }
    });

    if (!permission) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have write access to this content' }
      });
    }

    next();
  };
}
