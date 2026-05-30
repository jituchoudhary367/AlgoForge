import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9]+$/),
    email: z.string().email(),
    password: z.string()
      .min(8)
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string()
  })
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string()
  })
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string()
  })
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email()
  })
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string(),
    newPassword: z.string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[0-9]/)
      .regex(/[^A-Za-z0-9]/)
  })
});

export const onboardingSchema = z.object({
  body: z.object({
    ml_level: z.enum(['beginner', 'intermediate', 'advanced']),
    domains_of_interest: z.array(z.string())
  })
});
