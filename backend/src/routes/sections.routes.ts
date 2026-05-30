import { Router } from 'express';
import { SectionsController } from '../controllers/sections.controller';
import { validate } from '../middleware/validate';
import { updateSectionSchema, commitSectionSchema } from '../schemas/section.schema';

const router = Router({ mergeParams: true });

router.get('/:type', SectionsController.getSection);
router.put('/:type', validate(updateSectionSchema), SectionsController.updateSection);
router.post('/:type/commit', validate(commitSectionSchema), SectionsController.commitSection);
router.get('/:type/history', SectionsController.getHistory);
router.post('/:type/revert/:versionId', SectionsController.revertSection);

export default router;
