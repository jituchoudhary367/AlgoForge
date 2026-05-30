import { Router } from 'express';
import { LearningPathsController } from '../controllers/learningPaths.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', LearningPathsController.getAll);
router.get('/:id', LearningPathsController.getOne);
router.post('/:id/progress', requireAuth, LearningPathsController.updateProgress);
router.get('/:id/progress', requireAuth, LearningPathsController.getProgress);

export default router;
