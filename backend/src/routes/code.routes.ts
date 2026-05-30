import { Router } from 'express';
import { CodeController } from '../controllers/code.controller';
import { requireAuth } from '../middleware/auth';
import { executionLimiter } from '../middleware/rateLimiter';

const router = Router({ mergeParams: true });

router.post('/execute', requireAuth, executionLimiter, CodeController.execute);
router.post('/colab/open', requireAuth, CodeController.openColab);

export default router;
