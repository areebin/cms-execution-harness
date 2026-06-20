import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { ApiKeyController } from '../../../src/modules/auth/adapters/in/http/api-key.controller.js';
import { InvalidAccessTokenError } from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';
import {
  ApiKeyActorInactiveError,
  ApiKeyActorNotFoundError,
  IssueApiKeyForbiddenError
} from '../../../src/modules/auth/application/use-cases/issue-api-key.use-case.js';
import { ApiKeyNotFoundError } from '../../../src/modules/auth/application/use-cases/manage-api-keys.use-case.js';

describe('ApiKeyController', () => {
  const list = { execute: vi.fn().mockResolvedValue([]) };
  const revoke = { execute: vi.fn() };
  it('issues a key for the verified Admin actor', async () => {
    const createdAt = new Date('2026-06-19T05:00:00.000Z');
    const execute = vi.fn().mockResolvedValue({
      id: 'key-id', name: 'Website integration', key: 'cms_live_raw-key',
      prefix: 'cms_live_raw', createdAt
    });
    const controller = new ApiKeyController(
      { execute }, list, revoke,
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
    );

    await expect(controller.issue('Bearer signed-token', '127.0.0.1', { name: ' Website integration ' }))
      .resolves.toMatchObject({ id: 'key-id', key: 'cms_live_raw-key' });
    expect(execute).toHaveBeenCalledWith({
      actorId: 'admin-1', actorIp: '127.0.0.1', name: 'Website integration'
    });
  });

  it('rejects invalid credentials, names, actors, and roles', async () => {
    const invalidToken = new ApiKeyController(
      { execute: vi.fn() }, list, revoke,
      { verifyAccessToken: vi.fn().mockRejectedValue(new InvalidAccessTokenError()) }
    );
    await expect(invalidToken.issue('Bearer invalid', '127.0.0.1', { name: 'Website' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
    await expect(invalidToken.issue(undefined, '127.0.0.1', { name: '' }))
      .rejects.toBeInstanceOf(UnauthorizedException);

    const execute = vi.fn();
    const valid = new ApiKeyController(
      { execute }, list, revoke,
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
    );
    await expect(valid.issue('Bearer valid', '127.0.0.1', { name: '' }))
      .rejects.toBeInstanceOf(BadRequestException);

    for (const failure of [
      new ApiKeyActorNotFoundError(), new ApiKeyActorInactiveError(), new IssueApiKeyForbiddenError()
    ]) {
      const failing = new ApiKeyController(
        { execute: vi.fn().mockRejectedValue(failure) }, list, revoke,
        { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
      );
      const request = failing.issue('Bearer valid', '127.0.0.1', { name: 'Website' });
      if (failure instanceof IssueApiKeyForbiddenError) {
        await expect(request).rejects.toBeInstanceOf(ForbiddenException);
      } else {
        await expect(request).rejects.toBeInstanceOf(UnauthorizedException);
      }
    }
    expect(execute).not.toHaveBeenCalled();
  });

  it('lists and revokes keys for the verified Admin actor', async () => {
    const listExecute = vi.fn().mockResolvedValue([{ id: 'key-id', name: 'Website' }]);
    const revokeExecute = vi.fn().mockResolvedValue({ id: 'key-id', revokedAt: new Date() });
    const controller = new ApiKeyController(
      { execute: vi.fn() }, { execute: listExecute }, { execute: revokeExecute },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
    );

    await controller.list('Bearer valid');
    await controller.revoke('key-id', 'Bearer valid', '127.0.0.1');
    expect(listExecute).toHaveBeenCalledWith({ actorId: 'admin-1' });
    expect(revokeExecute).toHaveBeenCalledWith({
      actorId: 'admin-1', actorIp: '127.0.0.1', keyId: 'key-id'
    });
  });

  it('maps an unknown revocation target to not found', async () => {
    const controller = new ApiKeyController(
      { execute: vi.fn() }, list, { execute: vi.fn().mockRejectedValue(new ApiKeyNotFoundError()) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
    );
    await expect(controller.revoke('missing', 'Bearer valid', '127.0.0.1'))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('preserves unexpected verifier and revocation dependency failures', async () => {
    const failure = new Error('dependency failed');
    const verifierFailure = new ApiKeyController(
      { execute: vi.fn() }, list, revoke,
      { verifyAccessToken: vi.fn().mockRejectedValue(failure) }
    );
    await expect(verifierFailure.list('Bearer valid')).rejects.toBe(failure);

    const revokeFailure = new ApiKeyController(
      { execute: vi.fn() }, list, { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'admin-1', role: 'admin' }) }
    );
    await expect(revokeFailure.revoke('key-id', 'Bearer valid', '127.0.0.1'))
      .rejects.toBe(failure);
  });
});
