// @ts-nocheck
import { z } from 'zod';

const runtimeConfigSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(64),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().max(3600).default(900),
  PORT: z.coerce.number().int().positive().max(65_535).default(3000)
});

export type RuntimeConfig = {
  databaseUrl: string;
  jwtSecret: string;
  jwtAccessTtlSeconds: number;
  port: number;
};

export function parseRuntimeConfig(environment: Record<string, string | undefined>): RuntimeConfig {
  const result = runtimeConfigSchema.safeParse(environment);
  if (!result.success) {
    throw new Error('Invalid runtime configuration');
  }

  return {
    databaseUrl: result.data.DATABASE_URL,
    jwtSecret: result.data.JWT_SECRET,
    jwtAccessTtlSeconds: result.data.JWT_ACCESS_TTL_SECONDS,
    port: result.data.PORT
  };
}
