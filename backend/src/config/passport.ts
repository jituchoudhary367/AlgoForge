import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { prisma } from './db';

const handleOAuth = async (provider: string, profile: any, done: any) => {
  try {
    const email = profile.emails?.[0]?.value || `${provider}_${profile.id}@noemail.algoforge.dev`;
    // We remove the explicit throw on missing email since we fallback now

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Create user
      user = await prisma.user.create({
        data: {
          email,
          username: `${profile.username || profile.displayName?.replace(/\s+/g, '').toLowerCase() || 'user'}_${Date.now()}`.substring(0, 50),
          name: profile.displayName || profile.username || 'Unknown',
          avatarUrl: profile.photos?.[0]?.value,
          emailVerified: true,
          emailVerifiedAt: new Date()
        }
      });
    }

    await prisma.oAuthAccount.upsert({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId: profile.id
        }
      },
      update: {
        profileData: profile._json
      },
      create: {
        userId: user.id,
        provider,
        providerUserId: profile.id,
        profileData: profile._json
      }
    });

    done(null, user);
  } catch (error) {
    done(error);
  }
};
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: `${process.env.BACKEND_URL}/api/auth/google/callback`
    },
    (accessToken, refreshToken, profile, done) => {
      handleOAuth('google', profile, done);
    }
  )
);

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL: `${process.env.BACKEND_URL}/api/auth/github/callback`
    },
    (accessToken: string, refreshToken: string, profile: any, done: any) => {
      handleOAuth('github', profile, done);
    }
  )
);

export default passport;
