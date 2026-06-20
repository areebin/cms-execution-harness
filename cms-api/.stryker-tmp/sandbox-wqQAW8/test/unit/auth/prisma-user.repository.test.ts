// @ts-nocheck
import { describe, expect, it, vi } from 'vitest';

import { PrismaUserRepository } from '../../../src/modules/auth/adapters/out/persistence/prisma-user.repository.js';

describe('PrismaUserRepository', () => {
  it('maps an active persisted user into the authentication port model', async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: 'user-1',
      email: 'editor@example.test',
      passwordHash: 'stored-hash',
      role: 'EDITOR',
      status: 'ACTIVE'
    });
    const repository = new PrismaUserRepository({ user: { findUnique } });

    await expect(repository.findByEmail('editor@example.test')).resolves.toEqual({
      id: 'user-1',
      email: 'editor@example.test',
      passwordHash: 'stored-hash',
      role: 'editor',
      status: 'active'
    });
    expect(findUnique).toHaveBeenCalledWith({ where: { email: 'editor@example.test' } });
  });

  it('returns null when no persisted user matches', async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const repository = new PrismaUserRepository({ user: { findUnique } });

    await expect(repository.findByEmail('missing@example.test')).resolves.toBeNull();
    await expect(repository.findById('missing-id')).resolves.toBeNull();
  });

  it('finds persisted users by id for session refresh', async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: 'user-1', email: 'editor@example.test', passwordHash: 'stored-hash', role: 'EDITOR', status: 'ACTIVE'
    });
    const repository = new PrismaUserRepository({ user: { findUnique } });

    await expect(repository.findById('user-1')).resolves.toMatchObject({ id: 'user-1', role: 'editor' });
    expect(findUnique).toHaveBeenCalledWith({ where: { id: 'user-1' } });
  });
});
