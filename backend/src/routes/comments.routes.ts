import { Router } from 'express';
import { CommentsController } from '../controllers/comments.controller';
import { requireAuth } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.get('/', requireAuth, CommentsController.getComments);
router.post('/', requireAuth, CommentsController.create);
router.patch('/:commentId', requireAuth, CommentsController.update);
router.delete('/:commentId', requireAuth, CommentsController.delete);
router.post('/:commentId/resolve', requireAuth, CommentsController.resolve);

export default router;
