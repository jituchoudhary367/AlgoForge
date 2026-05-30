import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { requireAuth } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { PrismaClient } from '@prisma/client';
import { io } from '../config/socket';

const prisma = new PrismaClient();
const router = Router();

router.use(requireAuth, requireRole(['admin']));

router.get('/dashboard', AdminController.getDashboard);

// Users
router.get('/users', AdminController.getUsers);
router.patch('/users/:id', AdminController.updateUser);
router.delete('/users/:id', AdminController.deleteUser);

// Projects
router.get('/projects', AdminController.getProjects);
router.patch('/projects/:id', AdminController.updateProject);

// Pending changes (admin moderation)
router.get('/pending-changes', AdminController.getPendingChanges);
router.post('/pending-changes/:id/approve', AdminController.approvePendingChange);
router.post('/pending-changes/:id/reject', AdminController.rejectPendingChange);

// Audit log
router.get('/audit-log', AdminController.getAuditLog);

// Tags management
router.post('/tags', AdminController.createTag);
router.patch('/tags/:id', AdminController.updateTag);
router.delete('/tags/:id', AdminController.deleteTag);

// Learning paths management
router.post('/learning-paths', AdminController.createLearningPath);
router.patch('/learning-paths/:id', AdminController.updateLearningPath);

// Permissions Management
router.get('/permissions', async (req, res, next) => {
  try {
    const permissions = await prisma.contentPermission.findMany({
      include: {
        user: { select: { name: true, email: true, username: true } },
        grantor: { select: { name: true } }
      }
    });
    res.json(permissions);
  } catch (error) { next(error); }
});

router.post('/permissions/grant', async (req: any, res, next) => {
  try {
    const { userId, scope } = req.body;
    let permission = await prisma.contentPermission.findFirst({
      where: { userId, scope }
    });

    if (permission) {
      permission = await prisma.contentPermission.update({
        where: { id: permission.id },
        data: { isActive: true, revokedAt: null }
      });
    } else {
      permission = await prisma.contentPermission.create({
        data: { userId, scope, grantedBy: req.user.id }
      });
    }

    // Emit socket event to the granted user
    io.to(`user:${userId}`).emit('permission:granted', { scope, grantedBy: req.user.name });

    res.json({ permission });
  } catch (error) { next(error); }
});

router.post('/permissions/revoke/:permissionId', async (req, res, next) => {
  try {
    const { permissionId } = req.params;
    const permission = await prisma.contentPermission.update({
      where: { id: permissionId },
      data: { isActive: false, revokedAt: new Date() }
    });

    // Emit socket event to the revoked user
    io.to(`user:${permission.userId}`).emit('permission:revoked', { scope: permission.scope });

    res.json({ success: true });
  } catch (error) { next(error); }
});

router.get('/permissions/users', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true, name: true, email: true, username: true, avatarUrl: true,
        contentPermissions: {
          where: { isActive: true, revokedAt: null }
        }
      }
    });
    res.json(users);
  } catch (error) { next(error); }
});

// Explore Moderation
router.post('/projects/:id/moderate', async (req: any, res, next) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;
    
    // Auth: Admin OR user with 'explore_moderate' scope
    const isSpecial = req.user.role === 'admin';
    let hasScope = false;
    if (!isSpecial) {
      const perm = await prisma.contentPermission.findFirst({
        where: { userId: req.user.id, scope: 'explore_moderate', isActive: true, revokedAt: null }
      });
      hasScope = !!perm;
    }
    
    if (!isSpecial && !hasScope) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (action === 'hide') {
      await prisma.project.update({
        where: { id },
        data: { isCommunity: false }
      });

      await prisma.adminAuditLog.create({
        data: {
          adminId: req.user.id,
          action: 'explore_hide',
          targetType: 'project',
          targetId: id,
          reason
        }
      });

      io.to(`user:${project.userId}`).emit('project:moderated', { projectId: id, action: 'hidden', reason });
    } else if (action === 'show') {
      await prisma.project.update({
        where: { id },
        data: { isCommunity: true }
      });

      await prisma.adminAuditLog.create({
        data: { adminId: req.user.id, action: 'explore_show', targetType: 'project', targetId: id }
      });
    }

    res.json({ success: true });
  } catch (error) { next(error); }
});

router.get('/explore/moderated', async (req: any, res, next) => {
  try {
    // Auth checks
    const isSpecial = req.user.role === 'admin';
    let hasScope = false;
    if (!isSpecial) {
      const perm = await prisma.contentPermission.findFirst({
        where: { userId: req.user.id, scope: 'explore_moderate', isActive: true, revokedAt: null }
      });
      hasScope = !!perm;
    }
    
    if (!isSpecial && !hasScope) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const projects = await prisma.project.findMany({
      where: {
        isCommunity: false,
        visibility: 'public' // only projects that users WANT public but are hidden
      },
      include: {
        user: { select: { name: true, username: true } },
      }
    });

    // We can fetch the audit logs to find the reason
    const logs = await prisma.adminAuditLog.findMany({
      where: { targetType: 'project', action: 'explore_hide' },
      orderBy: { createdAt: 'desc' }
    });

    const results = projects.map(p => {
      const log = logs.find((l: any) => l.targetId === p.id);
      return {
        ...p,
        moderatedReason: log?.reason,
        moderatedAt: log?.createdAt
      };
    });

    res.json(results);
  } catch (error) { next(error); }
});

export default router;
