import { z } from 'zod';

const runtimeConfigSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(64),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().max(3600).default(900),
  OBJECT_STORAGE_ENDPOINT: z.string().url(),
  OBJECT_STORAGE_REGION: z.string().min(1),
  OBJECT_STORAGE_BUCKET: z.string().min(1),
  OBJECT_STORAGE_ACCESS_KEY: z.string().min(1),
  OBJECT_STORAGE_SECRET_KEY: z.string().min(1),
  OBJECT_STORAGE_FORCE_PATH_STYLE: z.enum(['true', 'false']).default('true'),
  PORT: z.coerce.number().int().positive().max(65_535).default(3000)
});

export type RuntimeConfig = {
  databaseUrl: string;
  jwtSecret: string;
  jwtAccessTtlSeconds: number;
  objectStorage: {
    endpoint: string;
    region: string;
    bucket: string;
    accessKey: string;
    secretKey: string;
    forcePathStyle: boolean;
  };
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
    objectStorage: {
      endpoint: result.data.OBJECT_STORAGE_ENDPOINT,
      region: result.data.OBJECT_STORAGE_REGION,
      bucket: result.data.OBJECT_STORAGE_BUCKET,
      accessKey: result.data.OBJECT_STORAGE_ACCESS_KEY,
      secretKey: result.data.OBJECT_STORAGE_SECRET_KEY,
      forcePathStyle: result.data.OBJECT_STORAGE_FORCE_PATH_STYLE === 'true'
    },
    port: result.data.PORT
  };
}
