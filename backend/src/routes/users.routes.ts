import { Router } from 'express';
import { UsersController } from '../controllers/users.controller';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
import { requireAuth } from '../middleware/auth';
import { uploadMiddleware } from '../config/multer';

const router = Router();

// Static /me routes MUST come before /:username to avoid shadowing
router.patch('/me', requireAuth, UsersController.updateProfile);
router.post('/me/avatar', requireAuth, uploadMiddleware.single('avatar'), UsersController.uploadAvatar);
router.get('/me/activity', requireAuth, UsersController.getActivity);

router.get('/me/permissions', requireAuth, async (req: any, res, next) => {
  try {
    const user = req.user;
    if (user.role === 'admin') {
      return res.json(['learning_write', 'roadmap_write', 'explore_moderate']);
    }
    
    const perms = await prisma.contentPermission.findMany({
      where: { userId: user.id, isActive: true, revokedAt: null }
    });
    
    res.json(perms.map(p => p.scope));
  } catch(error) {
    next(error);
  }
});

// Dynamic param last
router.get('/:username', UsersController.getProfile);

export default router;
