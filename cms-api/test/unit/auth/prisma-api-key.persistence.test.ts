import { describe, expect, it, vi } from 'vitest';

import { PrismaApiKeyPersistence } from '../../../src/modules/auth/adapters/out/persistence/prisma-api-key.persistence.js';
import type { PersistIssuedApiKeyInput } from '../../../src/modules/auth/application/ports/out/api-key-dependencies.port.js';

const createdAt = new Date('2026-06-19T05:00:00.000Z');
const input: PersistIssuedApiKeyInput = {
  key: {
    id: 'key-id', name: 'Website integration', keyHash: 'hashed-key', prefix: 'cms_live_raw',
    createdBy: 'admin-1', createdAt
  },
  audit: {
    id: 'audit-id', actorId: 'admin-1', actorIp: '127.0.0.1', action: 'api_key.created',
    targetType: 'api_key', targetId: 'key-id', summary: 'Created API key: Website integration',
    occurredAt: createdAt
  }
};

describe('PrismaApiKeyPersistence', () => {
  it('atomically inserts the key hash and audit event without a raw-key field', async () => {
    const keyCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const persistence = new PrismaApiKeyPersistence({
      apiKey: { findMany: vi.fn() },
      $transaction: (work) => work({
        apiKey: { create: keyCreate, updateMany: vi.fn() },
        auditEvent: { create: auditCreate }
      })
    });

    await persistence.persistIssuedKey(input);

    expect(keyCreate).toHaveBeenCalledWith({ data: {
      id: 'key-id', name: 'Website integration', keyHash: 'hashed-key', keyPrefix: 'cms_live_raw',
      createdBy: 'admin-1', createdAt
    } });
    expect(auditCreate).toHaveBeenCalledWith({ data: {
      id: 'audit-id', actorId: 'admin-1', actorIp: '127.0.0.1', action: 'api_key.created',
      targetType: 'api_key', targetId: 'key-id', summary: 'Created API key: Website integration',
      createdAt
    } });
    expect(JSON.stringify(keyCreate.mock.calls)).not.toContain('cms_live_raw-key');
  });

  it('lists only non-secret metadata in newest-first order', async () => {
    const persisted = {
      id: 'key-id', name: 'Website', keyPrefix: 'cms_live_abc', lastUsedAt: null,
      revokedAt: null, createdAt
    };
    const findMany = vi.fn().mockResolvedValue([persisted]);
    const persistence = new PrismaApiKeyPersistence({
      apiKey: { findMany },
      $transaction: vi.fn()
    });

    await expect(persistence.list()).resolves.toEqual([{
      id: 'key-id', name: 'Website', prefix: 'cms_live_abc', lastUsedAt: null,
      revokedAt: null, createdAt
    }]);
    expect(findMany).toHaveBeenCalledWith({
      select: {
        id: true, name: true, keyPrefix: true, lastUsedAt: true, revokedAt: true, createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
  });

  it('atomically revokes an active key and writes audit only when claimed', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const persistence = new PrismaApiKeyPersistence({
      apiKey: { findMany: vi.fn() },
      $transaction: (work) => work({
        apiKey: { create: vi.fn(), updateMany }, auditEvent: { create: auditCreate }
      })
    });
    const revoke = {
      keyId: 'key-id', revokedAt: createdAt,
      audit: {
        id: 'audit-id', actorId: 'admin-1', actorIp: '127.0.0.1', action: 'api_key.revoked' as const,
        targetType: 'api_key' as const, targetId: 'key-id', summary: 'Revoked API key: key-id',
        occurredAt: createdAt
      }
    };

    await expect(persistence.revoke(revoke)).resolves.toBe(true);
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'key-id', revokedAt: null }, data: { revokedAt: createdAt }
    });
    expect(auditCreate).toHaveBeenCalledTimes(1);

    updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(persistence.revoke(revoke)).resolves.toBe(false);
    expect(auditCreate).toHaveBeenCalledTimes(1);
  });
});
