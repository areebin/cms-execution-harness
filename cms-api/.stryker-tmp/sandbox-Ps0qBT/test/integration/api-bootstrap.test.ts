// @ts-nocheck
import { NestFactory } from '@nestjs/core';
import { afterEach, describe, expect, it } from 'vitest';

import type { INestApplication } from '@nestjs/common';

describe('production API bootstrap', () => {
  let application: INestApplication | undefined;

  afterEach(async () => {
    await application?.close();
  });

  it('boots the Nest HTTP adapter and exposes liveness', async () => {
    process.env.DATABASE_URL = 'postgresql://cms:cms@127.0.0.1:5432/cms';
    process.env.JWT_SECRET = 'a'.repeat(64);
    const { AppModule } = await import('../../src/composition/app.module.js');
    application = await NestFactory.create(AppModule, { logger: false });

    await application.listen(0, '127.0.0.1');
    const response = await fetch(`${await application.getUrl()}/healthz`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: 'ok' });

    const protectedContentResponse = await fetch(
      `${await application.getUrl()}/api/admin/content`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'article', title: 'Protected draft' })
      }
    );
    expect(protectedContentResponse.status).toBe(401);

    const protectedPublishResponse = await fetch(
      `${await application.getUrl()}/api/admin/content/00000000-0000-0000-0000-000000000001/publish`,
      { method: 'POST' }
    );
    expect(protectedPublishResponse.status).toBe(401);
  });
});
