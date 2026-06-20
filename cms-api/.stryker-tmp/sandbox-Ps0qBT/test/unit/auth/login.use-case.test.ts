// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { LoginUseCase } from '../../../src/modules/auth/application/use-cases/login.use-case.js';
import { AuthenticationFailedError } from '../../../src/modules/auth/application/authentication-failed.error.js';
import type { PasswordHasher } from '../../../src/modules/auth/application/ports/out/password-hasher.port.js';
import type { TokenSigner } from '../../../src/modules/auth/application/ports/out/token-signer.port.js';
import type {
  AuthUser,
  UserRepository
} from '../../../src/modules/auth/application/ports/out/user-repository.port.js';

class InMemoryUserRepository implements UserRepository {
  private readonly usersByEmail = new Map<string, AuthUser>();
  private readonly usersById = new Map<string, AuthUser>();

  constructor(users: AuthUser[]) {
    for (const user of users) {
      this.usersByEmail.set(user.email, user);
      this.usersById.set(user.id, user);
    }
  }

  findByEmail(email: string): Promise<AuthUser | null> {
    return Promise.resolve(this.usersByEmail.get(email) ?? null);
  }

  findById(id: string): Promise<AuthUser | null> {
    return Promise.resolve(this.usersById.get(id) ?? null);
  }
}

class FakePasswordHasher implements PasswordHasher {
  constructor(private readonly expectedPassword = 'valid') {}

  verify(plainTextPassword: string, passwordHash: string): Promise<boolean> {
    return Promise.resolve(plainTextPassword === this.expectedPassword && passwordHash === 'stored-hash');
  }
}

class FakeTokenSigner implements TokenSigner {
  signAccessToken(payload: { userId: string; role: string }): Promise<string> {
    return Promise.resolve(`token-for-${payload.userId}-${payload.role}`);
  }
}

function activeUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: 'user-1',
    email: 'editor@example.com',
    passwordHash: 'stored-hash',
    role: 'editor',
    status: 'active',
    ...overrides
  };
}

function makeUseCase(users: AuthUser[], hasher: PasswordHasher = new FakePasswordHasher()) {
  return new LoginUseCase({
    users: new InMemoryUserRepository(users),
    passwordHasher: hasher,
    tokenSigner: new FakeTokenSigner()
  });
}

describe('LoginUseCase', () => {
  it('rejects malformed email with a generic authentication failure', async () => {
    const login = makeUseCase([activeUser()]);

    await expect(
      login.execute({ email: 'not-an-email', password: 'valid' })
    ).rejects.toBeInstanceOf(AuthenticationFailedError);
  });

  it('rejects a missing user with a generic authentication failure', async () => {
    const login = makeUseCase([]);

    await expect(
      login.execute({ email: 'missing@example.com', password: 'valid' })
    ).rejects.toBeInstanceOf(AuthenticationFailedError);
  });

  it('rejects an invalid password with a generic authentication failure', async () => {
    const login = makeUseCase([activeUser()], new FakePasswordHasher('different-password'));

    await expect(
      login.execute({ email: 'editor@example.com', password: 'wrong-password' })
    ).rejects.toBeInstanceOf(AuthenticationFailedError);
  });

  it('rejects an inactive user before issuing a token', async () => {
    const login = makeUseCase([activeUser({ status: 'deactivated' })]);

    await expect(
      login.execute({ email: 'editor@example.com', password: 'valid' })
    ).rejects.toBeInstanceOf(AuthenticationFailedError);
  });

  it('returns token result for an active user with valid credentials', async () => {
    const login = makeUseCase([activeUser()]);

    const result = await login.execute({
      email: ' EDITOR@example.com ',
      password: 'valid'
    });

    expect(result).toEqual({
      userId: 'user-1',
      role: 'editor',
      accessToken: 'token-for-user-1-editor'
    });
  });
});
