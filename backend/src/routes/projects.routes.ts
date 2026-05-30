import { Router } from 'express';
import { ProjectsController } from '../controllers/projects.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProjectSchema, updateProjectSchema } from '../schemas/project.schema';
import sectionsRouter from './sections.routes';
import changesRouter from './changes.routes';

const router = Router();

router.post('/', requireAuth, validate(createProjectSchema), ProjectsController.create);
router.get('/', requireAuth, ProjectsController.getAll);
router.get('/:slug', ProjectsController.getOne);
router.patch('/:id', requireAuth, validate(updateProjectSchema), ProjectsController.update);
router.delete('/:id', requireAuth, ProjectsController.delete);
router.post('/:id/fork', requireAuth, ProjectsController.fork);
router.post('/:id/upvote', requireAuth, ProjectsController.upvote);
router.post('/:id/bookmark', requireAuth, ProjectsController.bookmark);

// Nested sub-routers
router.use('/:projectId/sections', requireAuth, sectionsRouter);
router.use('/:projectId/changes', requireAuth, changesRouter);

export default router;
