import { Router } from 'express';
import { TagsController } from '../controllers/tags.controller';

const router = Router();
router.get('/', TagsController.getAll);
router.get('/:slug', TagsController.getOne);

export default router;
