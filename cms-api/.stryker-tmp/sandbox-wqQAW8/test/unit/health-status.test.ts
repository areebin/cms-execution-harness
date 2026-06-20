// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { getHealthStatus } from '../../src/shared/health/health-status.js';

describe('getHealthStatus', () => {
  it('returns deterministic service health metadata', () => {
    const now = new Date('2026-06-17T00:00:00.000Z');

    const status = getHealthStatus({
      serviceName: 'cms-api',
      version: '0.0.0',
      now
    });

    expect(status).toEqual({
      service: 'cms-api',
      status: 'healthy',
      version: '0.0.0',
      checkedAt: '2026-06-17T00:00:00.000Z'
    });
  });
});
