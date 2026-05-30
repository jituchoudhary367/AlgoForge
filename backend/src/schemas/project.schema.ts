import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255),
    category: z.string(),
    description: z.string().optional(),
    difficulty: z.string(),
    template: z.string().default('blank'),
    visibility: z.string().default('private'),
    tags: z.array(z.string()).default([])
  })
});

export const updateProjectSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    visibility: z.enum(['private', 'public', 'invite_only']).optional(),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'research']).optional(),
    tags: z.array(z.string()).optional()
  })
});
