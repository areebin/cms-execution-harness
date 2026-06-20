import { describe, expect, it, vi } from 'vitest';

import {
  ApiKeyVerificationError,
  PrismaApiKeyVerifier
} from '../../../src/modules/auth/adapters/out/persistence/prisma-api-key.verifier.js';

const now = new Date('2026-06-19T06:00:00.000Z');

describe('PrismaApiKeyVerifier', () => {
  it('hashes a presented key and records successful use of an active key', async () => {
    const findUnique = vi.fn().mockResolvedValue({ id: 'key-id', revokedAt: null });
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const verifier = new PrismaApiKeyVerifier(
      { apiKey: { findUnique, updateMany } },
      { digest: vi.fn().mockReturnValue('hashed-key') },
      { now: () => now }
    );

    await expect(verifier.verify('cms_live_raw-key')).resolves.toEqual({ keyId: 'key-id' });
    expect(findUnique).toHaveBeenCalledWith({
      where: { keyHash: 'hashed-key' }, select: { id: true, revokedAt: true }
    });
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'key-id', revokedAt: null }, data: { lastUsedAt: now }
    });
  });

  it('rejects missing, revoked, and concurrently revoked keys generically', async () => {
    const findUnique = vi.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'key-id', revokedAt: now })
      .mockResolvedValueOnce({ id: 'key-id', revokedAt: null });
    const updateMany = vi.fn().mockResolvedValue({ count: 0 });
    const verifier = new PrismaApiKeyVerifier(
      { apiKey: { findUnique, updateMany } },
      { digest: () => 'hashed-key' },
      { now: () => now }
    );

    await expect(verifier.verify('missing')).rejects.toBeInstanceOf(ApiKeyVerificationError);
    await expect(verifier.verify('revoked')).rejects.toBeInstanceOf(ApiKeyVerificationError);
    await expect(verifier.verify('raced')).rejects.toBeInstanceOf(ApiKeyVerificationError);
  });
});
