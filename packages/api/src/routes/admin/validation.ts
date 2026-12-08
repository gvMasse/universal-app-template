import { z } from 'zod';

export const listInput = z.object({ limit: z.number().int().min(1).max(500).default(100) });
