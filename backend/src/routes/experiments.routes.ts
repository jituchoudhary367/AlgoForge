import { Router } from 'express';
import { ExperimentsController } from '../controllers/experiments.controller';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { createExperimentSchema } from '../schemas/experiment.schema';

const router = Router({ mergeParams: true });

router.post('/', requireAuth, validate(createExperimentSchema), ExperimentsController.create);
router.get('/', requireAuth, ExperimentsController.getAll);
router.get('/:expId', requireAuth, ExperimentsController.getOne);
router.delete('/:expId', requireAuth, ExperimentsController.delete);
router.post('/compare', requireAuth, ExperimentsController.compare);

export default router;
