import { Router } from 'express';
import { CollaboratorsController } from '../controllers/collaborators.controller';
import { requireAuth } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.get('/', requireAuth, CollaboratorsController.getCollaborators);
router.post('/invite', requireAuth, CollaboratorsController.invite);
router.patch('/:userId', requireAuth, CollaboratorsController.updateRole);
router.delete('/:userId', requireAuth, CollaboratorsController.removeCollaborator);

export default router;

// Invites sub-router — mounted separately at /api/invites
export const invitesRouter = Router();
invitesRouter.get('/:token', CollaboratorsController.getInvite);
invitesRouter.post('/:token/accept', requireAuth, CollaboratorsController.acceptInvite);
invitesRouter.post('/:token/reject', requireAuth, CollaboratorsController.rejectInvite);
