import { Router } from 'express';
import { ChangesController } from '../controllers/changes.controller';
import { requireAuth } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.get('/', requireAuth, ChangesController.list);
router.post('/', requireAuth, ChangesController.propose);
router.post('/:changeId/approve', requireAuth, ChangesController.approve);
router.post('/:changeId/reject', requireAuth, ChangesController.reject);

export default router;
