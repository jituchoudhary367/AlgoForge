import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { prisma } from '../config/db';

interface JwtPayload {
  sub: string;
  role: string;
  iat: number;
  exp: number;
}

export const authenticateJWT = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(); // Proceed without user attached
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyToken<JwtPayload>(token);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub }
    });

    if (user) {
      if (user.isBanned) {
        return res.status(403).json({
          success: false,
          error: {
             code: 'FORBIDDEN',
             message: `User is banned. Reason: ${user.banReason}`,
             requestId: req.headers['x-request-id']
          }
        });
      }
      req.user = user;
    }
    next();
  } catch (error) {
    // Invalid token, just proceed without user
    return next();
  }
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required',
        requestId: req.headers['x-request-id']
      }
    });
  }
  next();
};
