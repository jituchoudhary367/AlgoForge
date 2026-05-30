import { z } from 'zod';

export const createExperimentSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    hyperparams: z.record(z.any()).default({}),
    executionType: z.enum(['colab', 'python_script', 'inline']).optional()
  })
});
