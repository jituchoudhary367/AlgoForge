import { Router } from 'express';
import { NotificationsController } from '../controllers/notifications.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.get('/', requireAuth, NotificationsController.getNotifications);
router.post('/read-all', requireAuth, NotificationsController.readAll);
router.patch('/:id/read', requireAuth, NotificationsController.readOne);

export default router;
