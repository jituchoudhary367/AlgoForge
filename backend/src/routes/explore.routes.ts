import { Router } from 'express';
import { ExploreController } from '../controllers/explore.controller';
import { apiLimiter } from '../middleware/rateLimiter';

const router = Router();

// Static sub-paths must come before /:slug
router.get('/trending', apiLimiter, ExploreController.getTrending);
router.get('/tags', apiLimiter, ExploreController.getExploreTags);
router.get('/', apiLimiter, ExploreController.getExplore);
router.get('/:slug', apiLimiter, ExploreController.getExploreProject);

export default router;
