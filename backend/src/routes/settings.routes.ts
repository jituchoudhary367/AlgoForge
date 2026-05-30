import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);
router.get('/', SettingsController.getSettings);
router.patch('/appearance', SettingsController.updateAppearance);
router.patch('/editor', SettingsController.updateEditor);
router.patch('/notifications', SettingsController.updateNotificationSettings);
router.patch('/privacy', SettingsController.updatePrivacy);
router.post('/change-password', SettingsController.changePassword);
router.post('/change-email', SettingsController.changeEmail);
router.post('/export-data', SettingsController.exportData);
router.get('/sessions', SettingsController.getSessions);
// Static /sessions/all MUST come before /sessions/:id
router.delete('/sessions/all', SettingsController.revokeAllSessions);
router.delete('/sessions/:id', SettingsController.revokeSession);
router.delete('/account', SettingsController.deleteAccount);

export default router;
