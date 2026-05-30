import 'passport';

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      username: string;
      name: string;
      role: string;
      avatarUrl?: string | null;
      emailVerified: boolean;
      onboardingComplete: boolean;
      isBanned: boolean;
      isActive: boolean;
      banReason?: string | null;
      [key: string]: any;
    }
  }
}

