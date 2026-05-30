import jwt from 'jsonwebtoken';

// Use HS256 with a simple string secret (works without RSA key pair).
// If you have real RSA keys in JWT_PRIVATE_KEY / JWT_PUBLIC_KEY, the code
// will automatically use RS256. Otherwise it falls back to HS256 + JWT_SECRET.

const USE_RS256 = (() => {
  const pk = process.env.JWT_PRIVATE_KEY || '';
  // Only use RS256 if the key looks like a real PEM (not just the placeholder)
  return pk.includes('-----BEGIN') && !pk.includes('...');
})();

const getPrivateKey = () => {
  if (USE_RS256) {
    const key = process.env.JWT_PRIVATE_KEY!;
    return key.replace(/\\n/g, '\n');
  }
  const secret = process.env.JWT_SECRET || process.env.REFRESH_TOKEN_SECRET || 'algoforge-dev-secret-change-in-production';
  if (!secret || secret.length < 16) throw new Error('JWT_SECRET is too short or missing');
  return secret;
};

const getPublicKey = () => {
  if (USE_RS256) {
    const key = process.env.JWT_PUBLIC_KEY!;
    return key.replace(/\\n/g, '\n');
  }
  return getPrivateKey(); // symmetric — same key for verify
};

export const signToken = (payload: object, expiresIn: string | number = '15m'): string => {
  return jwt.sign(payload, getPrivateKey(), {
    algorithm: USE_RS256 ? 'RS256' : 'HS256',
    expiresIn: expiresIn as any,
  });
};

export const verifyToken = <T>(token: string): T => {
  return jwt.verify(token, getPublicKey(), {
    algorithms: USE_RS256 ? ['RS256'] : ['HS256'],
  }) as T;
};
