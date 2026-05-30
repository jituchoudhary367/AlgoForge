import { Router } from 'express';
import { SearchController } from '../controllers/search.controller';
import { searchLimiter } from '../middleware/rateLimiter';

const router = Router();
router.get('/', searchLimiter, SearchController.search);

export default router;
