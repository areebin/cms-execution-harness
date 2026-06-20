// @ts-nocheck
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { PublishContentController } from '../../../src/modules/content/adapters/in/http/publish-content.controller.js';
import { InvalidAccessTokenError } from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';
import {
  ContentNotFoundError,
  PublishActorInactiveError,
  PublishActorNotFoundError,
  PublishContentForbiddenError,
  PublishContentRevisionConflictError
} from '../../../src/modules/content/application/use-cases/publish-content.use-case.js';
import {
  InvalidContentTransitionError,
  PublishRequirementsError
} from '../../../src/modules/content/domain/content.js';
import { ContentStatus } from '../../../src/modules/content/domain/content-types.js';

describe('PublishContentController', () => {
  it('publishes content for the verified bearer actor', async () => {
    const publishedAt = new Date('2026-06-19T04:00:00.000Z');
    const execute = vi.fn().mockResolvedValue({
      id: 'content-1', status: ContentStatus.Published, revision: 4, publishedAt
    });
    const controller = new PublishContentController(
      { execute },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) }
    );

    await expect(
      controller.publish('content-1', 'Bearer signed-token', '127.0.0.1')
    ).resolves.toMatchObject({ status: ContentStatus.Published, revision: 4 });
    expect(execute).toHaveBeenCalledWith({
      actorId: 'editor-1', actorIp: '127.0.0.1', contentId: 'content-1'
    });
  });

  it('rejects missing and invalid credentials', async () => {
    const controller = new PublishContentController(
      { execute: vi.fn() },
      { verifyAccessToken: vi.fn().mockRejectedValue(new InvalidAccessTokenError()) }
    );

    await expect(controller.publish('content-1', undefined, '127.0.0.1'))
      .rejects.toBeInstanceOf(UnauthorizedException);
    await expect(controller.publish('content-1', 'Bearer invalid', '127.0.0.1'))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it.each([
    [new PublishActorNotFoundError('actor-1'), UnauthorizedException, 'authentication_failed'],
    [new PublishActorInactiveError(), UnauthorizedException, 'authentication_failed'],
    [new ContentNotFoundError('content-1'), NotFoundException, 'content_not_found'],
    [new PublishContentForbiddenError(), ForbiddenException, 'forbidden'],
    [new PublishContentRevisionConflictError(), ConflictException, 'revision_conflict'],
    [new InvalidContentTransitionError(ContentStatus.Draft, ContentStatus.Published), ConflictException, 'content_not_publishable'],
    [new PublishRequirementsError(['body']), ConflictException, 'publish_requirements_missing']
  ])('maps publication failure %s to its HTTP response', async (failure, expected, code) => {
    const controller = new PublishContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) }
    );

    const request = controller.publish('content-1', 'Bearer valid', '127.0.0.1');
    await expect(request).rejects.toBeInstanceOf(expected);
    await expect(request).rejects.toMatchObject({ response: { error: { code } } });
  });

  it('preserves unexpected application and verifier failures', async () => {
    const failure = new Error('dependency failed');
    const applicationFailure = new PublishContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) }
    );
    await expect(applicationFailure.publish('content-1', 'Bearer valid', '127.0.0.1'))
      .rejects.toBe(failure);

    const verifierFailure = new PublishContentController(
      { execute: vi.fn() },
      { verifyAccessToken: vi.fn().mockRejectedValue(failure) }
    );
    await expect(verifierFailure.publish('content-1', 'Bearer valid', '127.0.0.1'))
      .rejects.toBe(failure);
  });
});
