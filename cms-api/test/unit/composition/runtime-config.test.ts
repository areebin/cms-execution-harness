import { describe, expect, it } from 'vitest';

import { parseRuntimeConfig } from '../../../src/composition/runtime-config.js';

describe('runtime configuration', () => {
  const signingKey = 'a'.repeat(64);
  const storageSecret = ['local', 'storage', 'credential'].join('-');

  it('parses production dependencies and bounded access-token settings', () => {
    expect(
      parseRuntimeConfig({
        DATABASE_URL: 'postgresql://cms@127.0.0.1:5432/cms',
        JWT_SECRET: signingKey,
        JWT_ACCESS_TTL_SECONDS: '900',
        OBJECT_STORAGE_ENDPOINT: 'http://127.0.0.1:9000',
        OBJECT_STORAGE_REGION: 'us-east-1',
        OBJECT_STORAGE_BUCKET: 'cms-media',
        OBJECT_STORAGE_ACCESS_KEY: 'local-access',
        OBJECT_STORAGE_SECRET_KEY: storageSecret,
        OBJECT_STORAGE_FORCE_PATH_STYLE: 'true',
        PORT: '3000'
      })
    ).toEqual({
      databaseUrl: 'postgresql://cms@127.0.0.1:5432/cms',
      jwtSecret: signingKey,
      jwtAccessTtlSeconds: 900,
      objectStorage: {
        endpoint: 'http://127.0.0.1:9000',
        region: 'us-east-1',
        bucket: 'cms-media',
        accessKey: 'local-access',
        secretKey: storageSecret,
        forcePathStyle: true
      },
      port: 3000
    });
  });

  it('rejects missing secrets and access-token TTLs over one hour', () => {
    expect(() =>
      parseRuntimeConfig({
        DATABASE_URL: 'postgresql://cms@127.0.0.1:5432/cms',
        JWT_ACCESS_TTL_SECONDS: '3601'
      })
    ).toThrow('Invalid runtime configuration');
  });
});
