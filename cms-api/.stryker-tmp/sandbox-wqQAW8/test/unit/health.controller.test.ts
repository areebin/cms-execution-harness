// @ts-nocheck
import { ServiceUnavailableException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { HealthController } from '../../src/shared/health/health.controller.js';

describe('HealthController', () => {
  it('reports process liveness and database readiness', async () => {
    const controller = new HealthController({ check: vi.fn().mockResolvedValue(true) });

    expect(controller.health()).toEqual({ status: 'ok' });
    await expect(controller.ready()).resolves.toEqual({ status: 'ready' });
  });

  it('returns unavailable when the database readiness probe fails', async () => {
    const controller = new HealthController({ check: vi.fn().mockResolvedValue(false) });

    await expect(controller.ready()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
