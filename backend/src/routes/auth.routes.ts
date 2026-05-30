import { Router, Request, Response } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimiter';
import { requireAuth } from '../middleware/auth';
import { 
  registerSchema, loginSchema, verifyEmailSchema, 
  refreshSchema, forgotPasswordSchema, resetPasswordSchema, 
  onboardingSchema 
} from '../schemas/auth.schema';
import passport from 'passport';
import { AuthService } from '../services/auth.service';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), AuthController.register);
router.post('/verify-email', authLimiter, validate(verifyEmailSchema), AuthController.verifyEmail);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/refresh', validate(refreshSchema), AuthController.refresh);
router.post('/logout', requireAuth, AuthController.logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), AuthController.resetPassword);
router.post('/resend-verification', authLimiter, AuthController.resendVerification);

// OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false, prompt: 'select_account' }));
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/login' }), async (req: Request, res: Response) => {
  const session = await AuthService.createSession((req.user as any).id, req.ip, req.headers['user-agent']);
  res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${session.accessToken}&refreshToken=${session.refreshToken}`);
});

router.get('/github', passport.authenticate('github', { scope: ['user:email', 'read:user'], session: false }));
router.get('/github/callback', passport.authenticate('github', { session: false, failureRedirect: '/login' }), async (req: Request, res: Response) => {
  const session = await AuthService.createSession((req.user as any).id, req.ip, req.headers['user-agent']);
  res.redirect(`${process.env.FRONTEND_URL}/auth/callback?accessToken=${session.accessToken}&refreshToken=${session.refreshToken}`);
});

// Authenticated
router.get('/me', requireAuth, AuthController.getMe);
router.post('/onboarding', requireAuth, validate(onboardingSchema), AuthController.onboarding);

export default router;
