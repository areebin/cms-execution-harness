// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { AuthenticationFailedError } from '../../../src/modules/auth/application/authentication-failed.error.js';
import { CreateSessionUseCase } from '../../../src/modules/auth/application/use-cases/create-session.use-case.js';
import { LogoutUseCase } from '../../../src/modules/auth/application/use-cases/logout.use-case.js';
import { RefreshSessionUseCase } from '../../../src/modules/auth/application/use-cases/refresh-session.use-case.js';
import type { Login } from '../../../src/modules/auth/application/ports/in/login.port.js';
import type {
  RefreshTokenCodec,
  RefreshTokenRepository
} from '../../../src/modules/auth/application/ports/out/refresh-token-repository.port.js';
import type { TokenSigner } from '../../../src/modules/auth/application/ports/out/token-signer.port.js';
import type { UserRepository } from '../../../src/modules/auth/application/ports/out/user-repository.port.js';

class FakeRefreshTokens implements RefreshTokenRepository {
  readonly created: Array<{ userId: string; tokenHash: string; expiresAt: Date }> = [];
  readonly revoked: string[] = [];
  rotationUserId: string | null = 'user-1';

  create(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void> {
    this.created.push(input);
    return Promise.resolve();
  }

  rotate(): Promise<{ userId: string } | null> {
    return Promise.resolve(this.rotationUserId === null ? null : { userId: this.rotationUserId });
  }

  revokeByHash(tokenHash: string): Promise<void> {
    this.revoked.push(tokenHash);
    return Promise.resolve();
  }
}

const codec: RefreshTokenCodec = {
  generate: () => ({ plainText: 'new-refresh-token', tokenHash: 'new-token-hash' }),
  digest: (token) => `hash:${token}`
};
const clock = { now: () => new Date('2026-06-18T00:00:00.000Z') };
const signer: TokenSigner = {
  signAccessToken: ({ userId, role }) => Promise.resolve(`access:${userId}:${role}`)
};

describe('session use cases', () => {
  it('adds a persisted opaque refresh token to successful login', async () => {
    const refreshTokens = new FakeRefreshTokens();
    const login: Login = {
      execute: () =>
        Promise.resolve({ userId: 'user-1', role: 'editor', accessToken: 'access-token' })
    };
    const sessions = new CreateSessionUseCase({
      login,
      refreshTokens,
      codec,
      clock,
      refreshTtlMs: 14 * 24 * 60 * 60 * 1000
    });

    await expect(sessions.execute({ email: 'editor@example.test', password: 'valid' })).resolves.toEqual({
      userId: 'user-1',
      role: 'editor',
      accessToken: 'access-token',
      refreshToken: 'new-refresh-token'
    });
    expect(refreshTokens.created).toEqual([
      {
        userId: 'user-1',
        tokenHash: 'new-token-hash',
        expiresAt: new Date('2026-07-02T00:00:00.000Z')
      }
    ]);
  });

  it('rotates a valid refresh token and issues a new access token', async () => {
    const refreshTokens = new FakeRefreshTokens();
    const users: UserRepository = {
      findByEmail: () => Promise.resolve(null),
      findById: () =>
        Promise.resolve({
          id: 'user-1', email: 'editor@example.test', passwordHash: 'hash', role: 'editor', status: 'active'
        })
    };
    const refresh = new RefreshSessionUseCase({
      users,
      refreshTokens,
      codec,
      clock,
      tokenSigner: signer,
      refreshTtlMs: 14 * 24 * 60 * 60 * 1000
    });

    await expect(refresh.execute({ refreshToken: 'old-token' })).resolves.toEqual({
      userId: 'user-1',
      role: 'editor',
      accessToken: 'access:user-1:editor',
      refreshToken: 'new-refresh-token'
    });
  });

  it('rejects an expired, reused, or deactivated refresh session', async () => {
    const refreshTokens = new FakeRefreshTokens();
    refreshTokens.rotationUserId = null;
    const users: UserRepository = {
      findByEmail: () => Promise.resolve(null),
      findById: () => Promise.resolve(null)
    };
    const refresh = new RefreshSessionUseCase({
      users,
      refreshTokens,
      codec,
      clock,
      tokenSigner: signer,
      refreshTtlMs: 1
    });

    await expect(refresh.execute({ refreshToken: 'reused-token' })).rejects.toBeInstanceOf(
      AuthenticationFailedError
    );

    refreshTokens.rotationUserId = 'user-1';
    users.findById = () =>
      Promise.resolve({
        id: 'user-1', email: 'editor@example.test', passwordHash: 'hash', role: 'editor', status: 'deactivated'
      });
    await expect(refresh.execute({ refreshToken: 'deactivated-token' })).rejects.toBeInstanceOf(
      AuthenticationFailedError
    );
  });

  it('revokes logout tokens idempotently', async () => {
    const refreshTokens = new FakeRefreshTokens();
    const logout = new LogoutUseCase({ refreshTokens, codec });

    await expect(logout.execute({ refreshToken: 'current-token' })).resolves.toBeUndefined();
    expect(refreshTokens.revoked).toEqual(['hash:current-token']);
  });
});
