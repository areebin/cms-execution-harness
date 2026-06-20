// @ts-nocheck
import type { PrismaClient } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';

import { PrismaRefreshTokenRepository } from '../../../src/modules/auth/adapters/out/persistence/prisma-refresh-token.repository.js';
import { CryptoRefreshTokenCodec } from '../../../src/modules/auth/adapters/out/security/crypto-refresh-token-codec.js';

describe('refresh token adapters', () => {
  it('generates opaque tokens and stable SHA-256 digests', () => {
    const codec = new CryptoRefreshTokenCodec();
    const issued = codec.generate();

    expect(issued.plainText).toHaveLength(64);
    expect(issued.tokenHash).toHaveLength(64);
    expect(issued.tokenHash).toBe(codec.digest(issued.plainText));
    expect(issued.tokenHash).not.toBe(issued.plainText);
  });

  it('persists, rotates, and revokes refresh tokens', async () => {
    const create = vi.fn().mockResolvedValue({});
    const findUnique = vi.fn().mockResolvedValue({
      id: 'token-1', userId: 'user-1', revokedAt: null, expiresAt: new Date('2026-07-01T00:00:00Z')
    });
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const transactionClient = { refreshToken: { create, findUnique, updateMany } };
    const client = {
      refreshToken: transactionClient.refreshToken,
      $transaction: (operation: (transaction: typeof transactionClient) => Promise<unknown>) =>
        operation(transactionClient)
    } as unknown as PrismaClient;
    const repository = new PrismaRefreshTokenRepository(client);

    await repository.create({
      userId: 'user-1', tokenHash: 'initial-hash', expiresAt: new Date('2026-07-01T00:00:00Z')
    });
    await expect(
      repository.rotate({
        presentedHash: 'initial-hash',
        replacementHash: 'replacement-hash',
        now: new Date('2026-06-18T00:00:00Z'),
        replacementExpiresAt: new Date('2026-07-02T00:00:00Z')
      })
    ).resolves.toEqual({ userId: 'user-1' });
    await repository.revokeByHash('replacement-hash');

    expect(create).toHaveBeenCalledTimes(2);
    expect(updateMany).toHaveBeenCalledTimes(2);
  });

  it.each([
    null,
    { id: 'token-1', userId: 'user-1', revokedAt: new Date(), expiresAt: new Date('2026-07-01') },
    { id: 'token-1', userId: 'user-1', revokedAt: null, expiresAt: new Date('2026-01-01') }
  ])('rejects missing, revoked, and expired rotation inputs', async (record) => {
    const transactionClient = {
      refreshToken: {
        create: vi.fn(),
        findUnique: vi.fn().mockResolvedValue(record),
        updateMany: vi.fn()
      }
    };
    const client = {
      refreshToken: transactionClient.refreshToken,
      $transaction: (operation: (transaction: typeof transactionClient) => Promise<unknown>) =>
        operation(transactionClient)
    } as unknown as PrismaClient;
    const repository = new PrismaRefreshTokenRepository(client);

    await expect(
      repository.rotate({
        presentedHash: 'hash', replacementHash: 'new-hash',
        now: new Date('2026-06-18'), replacementExpiresAt: new Date('2026-07-01')
      })
    ).resolves.toBeNull();
  });

  it('rejects a concurrent rotation that loses the atomic claim', async () => {
    const transactionClient = {
      refreshToken: {
        create: vi.fn(),
        findUnique: vi.fn().mockResolvedValue({
          id: 'token-1', userId: 'user-1', revokedAt: null, expiresAt: new Date('2026-07-01')
        }),
        updateMany: vi.fn().mockResolvedValue({ count: 0 })
      }
    };
    const client = {
      refreshToken: transactionClient.refreshToken,
      $transaction: (operation: (transaction: typeof transactionClient) => Promise<unknown>) =>
        operation(transactionClient)
    } as unknown as PrismaClient;

    await expect(
      new PrismaRefreshTokenRepository(client).rotate({
        presentedHash: 'hash', replacementHash: 'replacement',
        now: new Date('2026-06-18'), replacementExpiresAt: new Date('2026-07-01')
      })
    ).resolves.toBeNull();
  });
});
