// src/env.ts
import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  MAIL_URL: z.url(),
  JWT_SECRET: z.string().min(32),
});

export function env() {
  const result = Env.safeParse(process.env);
  if (!result.success) throw new Error(`Wrong settings:\n${z.prettifyError(result.error)}`);
  return result.data;
}
