import { z } from 'zod';

export const codeInput = z.object({ code: z.string().trim().min(6).max(20) });
