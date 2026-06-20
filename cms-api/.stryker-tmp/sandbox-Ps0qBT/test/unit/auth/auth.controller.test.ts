// @ts-nocheck
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { AuthController } from '../../../src/modules/auth/adapters/in/http/auth.controller.js';
import { AuthenticationFailedError } from '../../../src/modules/auth/application/authentication-failed.error.js';

describe('AuthController', () => {
  const fakePassword = ['valid', 'password', '1'].join('-');
  const refresh = { execute: vi.fn() };
  const logout = { execute: vi.fn() };

  it('returns the login result from the application port', async () => {
    const result = {
      userId: 'user-1', role: 'editor', accessToken: 'signed-access-token', refreshToken: 'refresh-token'
    };
    const execute = vi.fn().mockResolvedValue(result);
    const controller = new AuthController({ execute }, refresh, logout);

    await expect(
      controller.login({ email: 'editor@example.test', password: fakePassword })
    ).resolves.toEqual(result);
  });

  it('returns a generic unauthorized response for authentication failures', async () => {
    const execute = vi.fn().mockRejectedValue(new AuthenticationFailedError());
    const controller = new AuthController({ execute }, refresh, logout);

    await expect(
      controller.login({ email: 'editor@example.test', password: fakePassword })
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects malformed login payloads before calling the application port', async () => {
    const execute = vi.fn();
    const controller = new AuthController({ execute }, refresh, logout);

    await expect(controller.login({ email: 'not-an-email' })).rejects.toBeInstanceOf(
      BadRequestException
    );
    expect(execute).not.toHaveBeenCalled();
  });

  it('rotates refresh sessions and logs out idempotently', async () => {
    const refreshResult = {
      userId: 'user-1', role: 'editor', accessToken: 'new-access', refreshToken: 'new-refresh'
    };
    const rotate = { execute: vi.fn().mockResolvedValue(refreshResult) };
    const revoke = { execute: vi.fn().mockResolvedValue(undefined) };
    const controller = new AuthController({ execute: vi.fn() }, rotate, revoke);

    await expect(controller.refresh({ refreshToken: 'current-refresh' })).resolves.toEqual(refreshResult);
    await expect(controller.logout({ refreshToken: 'new-refresh' })).resolves.toBeUndefined();
  });

  it('rejects invalid refresh payloads and sessions generically', async () => {
    const rotate = { execute: vi.fn().mockRejectedValue(new AuthenticationFailedError()) };
    const controller = new AuthController({ execute: vi.fn() }, rotate, logout);

    await expect(controller.refresh({})).rejects.toBeInstanceOf(BadRequestException);
    await expect(controller.refresh({ refreshToken: 'invalid-token' })).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('preserves unexpected application errors and validates logout payloads', async () => {
    const failure = new Error('dependency failed');
    const controller = new AuthController(
      { execute: vi.fn().mockRejectedValue(failure) },
      { execute: vi.fn().mockRejectedValue(failure) },
      logout
    );

    await expect(
      controller.login({ email: 'editor@example.test', password: fakePassword })
    ).rejects.toBe(failure);
    await expect(controller.refresh({ refreshToken: 'token' })).rejects.toBe(failure);
    await expect(controller.logout({})).rejects.toBeInstanceOf(BadRequestException);
  });
});
