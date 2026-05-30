import { z } from 'zod';

export const updateSectionSchema = z.object({
  body: z.object({
    content: z.any(),
    message: z.string().optional()
  })
});

export const commitSectionSchema = z.object({
  body: z.object({
    message: z.string()
  })
});
