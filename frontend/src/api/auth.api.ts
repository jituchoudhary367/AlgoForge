import client from './client';

export const authApi = {
  register: (data: { name: string; username: string; email: string; password: string }) =>
    client.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    client.post('/auth/login', data),

  logout: () =>
    client.post('/auth/logout'),

  verifyEmail: (token: string) =>
    client.post('/auth/verify-email', { token }),

  resendVerification: (email: string) =>
    client.post('/auth/resend-verification', { email }),

  forgotPassword: (email: string) =>
    client.post('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; newPassword: string }) =>
    client.post('/auth/reset-password', data),

  getMe: () =>
    client.get('/auth/me'),

  completeOnboarding: (data: { ml_level: string; domains_of_interest: string[] }) =>
    client.post('/auth/onboarding', data),

  refreshToken: (refreshToken: string) =>
    client.post('/auth/refresh', { refreshToken }),
};
