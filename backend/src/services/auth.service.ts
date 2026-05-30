import { prisma } from '../config/db';
import { hashPassword, comparePassword, generateRandomToken, hashToken } from '../utils/crypto';
import { signToken } from '../utils/jwt';
import { sendEmail } from './email.service';

export class AuthService {
  static async register({ email, username, name, password }: any) {
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    });
    if (existingUser) throw new Error('Email or username already taken');

    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email, username, name, passwordHash: hashedPassword }
    });

    const verifyToken = generateRandomToken();
    await prisma.emailToken.create({
      data: {
        userId: user.id,
        token: verifyToken,
        type: 'verify',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });

    const verifyLink = `${process.env.FRONTEND_URL}/verify-email?token=${verifyToken}`;
    await sendEmail(email, 'Verify your Algoforge account', `<p>Click here: <a href="${verifyLink}">Verify Email</a></p>`);

    return user;
  }

  static async verifyEmail(token: string, ipAddress?: string, userAgent?: string) {
    const emailToken = await prisma.emailToken.findUnique({ where: { token } });
    if (!emailToken || emailToken.type !== 'verify' || emailToken.usedAt || emailToken.expiresAt < new Date()) {
      throw new Error('Invalid or expired token');
    }

    const user = await prisma.user.update({
      where: { id: emailToken.userId },
      data: { emailVerified: true, emailVerifiedAt: new Date() }
    });

    await prisma.emailToken.update({
      where: { id: emailToken.id },
      data: { usedAt: new Date() }
    });

    return this.createSession(user.id, ipAddress, userAgent);
  }

  static async login(email: string, password: string, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) throw new Error('Invalid email or password');
    if (!user.emailVerified) throw new Error('Email not verified');
    if (user.isBanned) throw new Error(`Account banned: ${user.banReason}`);

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) throw new Error('Invalid email or password');

    return this.createSession(user.id, ipAddress, userAgent);
  }

  static async createSession(userId: string, ipAddress?: string, userAgent?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const accessToken = signToken({ sub: user.id, role: user.role, onboardingComplete: user.onboardingComplete });
    const refreshToken = generateRandomToken(64);
    const refreshTokenHash = hashToken(refreshToken);
    const tokenHash = hashToken(accessToken);

    await prisma.session.create({
      data: {
        userId,
        tokenHash,
        refreshTokenHash,
        ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        refreshExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });

    return { accessToken, refreshToken, user };
  }

  static async refresh(refreshToken: string, ipAddress?: string, userAgent?: string) {
    const refreshTokenHash = hashToken(refreshToken);
    const session = await prisma.session.findUnique({ where: { refreshTokenHash } });
    
    if (!session || session.revokedAt || !session.refreshExpiresAt || session.refreshExpiresAt < new Date()) {
      throw new Error('Invalid refresh token');
    }

    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() }
    });

    return this.createSession(session.userId, ipAddress, userAgent);
  }

  static async logout(accessToken: string) {
    const tokenHash = hashToken(accessToken);
    await prisma.session.update({
      where: { tokenHash },
      data: { revokedAt: new Date() }
    }).catch(() => null);
  }

  static async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return; // Don't leak user existence

    const resetToken = generateRandomToken();
    await prisma.emailToken.create({
      data: {
        userId: user.id,
        token: resetToken,
        type: 'reset_password',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hr
      }
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail(email, 'Password Reset', `<p>Reset your password here: <a href="${resetLink}">Reset</a></p>`);
  }

  static async resetPassword(token: string, newPassword: string) {
    const emailToken = await prisma.emailToken.findUnique({ where: { token } });
    if (!emailToken || emailToken.type !== 'reset_password' || emailToken.usedAt || emailToken.expiresAt < new Date()) {
      throw new Error('Invalid or expired token');
    }

    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: emailToken.userId },
      data: { passwordHash: hashedPassword }
    });

    await prisma.emailToken.update({
      where: { id: emailToken.id },
      data: { usedAt: new Date() }
    });

    await prisma.session.updateMany({
      where: { userId: emailToken.userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  static async resendVerification(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerified) return; // Don't leak

    // Invalidate old tokens
    await prisma.emailToken.updateMany({
      where: { userId: user.id, type: 'verify', usedAt: null },
      data: { usedAt: new Date() }
    });

    const verifyToken = generateRandomToken();
    await prisma.emailToken.create({
      data: {
        userId: user.id,
        token: verifyToken,
        type: 'verify',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });

    const verifyLink = `${process.env.FRONTEND_URL}/verify-email?token=${verifyToken}`;
    await sendEmail(email, 'Verify your Algoforge account', `<p>Click here: <a href="${verifyLink}">Verify Email</a></p>`);
  }
}

