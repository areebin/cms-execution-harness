// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { parseRuntimeConfig } from '../../../src/composition/runtime-config.js';

describe('runtime configuration', () => {
  const signingKey = 'a'.repeat(64);

  it('parses production dependencies and bounded access-token settings', () => {
    expect(
      parseRuntimeConfig({
        DATABASE_URL: 'postgresql://cms@127.0.0.1:5432/cms',
        JWT_SECRET: signingKey,
        JWT_ACCESS_TTL_SECONDS: '900',
        PORT: '3000'
      })
    ).toEqual({
      databaseUrl: 'postgresql://cms@127.0.0.1:5432/cms',
      jwtSecret: signingKey,
      jwtAccessTtlSeconds: 900,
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
