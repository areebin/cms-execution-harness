// @ts-nocheck
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { SubmitContentController } from '../../../src/modules/content/adapters/in/http/submit-content.controller.js';
import { InvalidAccessTokenError } from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';
import {
  SubmitContentActorInactiveError,
  SubmitContentActorNotFoundError,
  SubmitContentForbiddenError,
  SubmitContentNotFoundError,
  SubmitContentRevisionConflictError
} from '../../../src/modules/content/application/use-cases/submit-content.use-case.js';
import { InvalidContentTransitionError } from '../../../src/modules/content/domain/content.js';
import { ContentStatus } from '../../../src/modules/content/domain/content-types.js';

describe('SubmitContentController', () => {
  it('submits content for the verified bearer actor', async () => {
    const submittedAt = new Date('2026-06-19T03:00:00.000Z');
    const execute = vi.fn().mockResolvedValue({
      id: 'content-1', status: ContentStatus.InReview, revision: 3, submittedAt
    });
    const verifier = { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) };
    const controller = new SubmitContentController({ execute }, verifier);

    await expect(
      controller.submit('content-1', 'Bearer signed-token', '127.0.0.1', { revision: 2 })
    ).resolves.toMatchObject({ status: ContentStatus.InReview, revision: 3 });
    expect(execute).toHaveBeenCalledWith({
      actorId: 'author-1', actorIp: '127.0.0.1', contentId: 'content-1', revision: 2
    });
  });

  it('rejects missing credentials and malformed revisions', async () => {
    const execute = vi.fn();
    const controller = new SubmitContentController(
      { execute },
      { verifyAccessToken: vi.fn().mockRejectedValue(new InvalidAccessTokenError()) }
    );

    await expect(
      controller.submit('content-1', undefined, '127.0.0.1', { revision: 2 })
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      controller.submit('content-1', 'Bearer invalid', '127.0.0.1', { revision: 2 })
    ).rejects.toBeInstanceOf(UnauthorizedException);

    const validController = new SubmitContentController(
      { execute },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );
    await expect(
      validController.submit('', 'Bearer valid', '127.0.0.1', { revision: 0 })
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(execute).not.toHaveBeenCalled();
  });

  it.each([
    [new SubmitContentActorNotFoundError(), UnauthorizedException, 'authentication_failed'],
    [new SubmitContentActorInactiveError(), UnauthorizedException, 'authentication_failed'],
    [new SubmitContentNotFoundError(), NotFoundException, 'content_not_found'],
    [new SubmitContentForbiddenError(), ForbiddenException, 'forbidden'],
    [new SubmitContentRevisionConflictError(), ConflictException, 'revision_conflict'],
    [
      new InvalidContentTransitionError(ContentStatus.InReview, ContentStatus.InReview),
      ConflictException,
      'content_not_submittable'
    ]
  ])('maps submission failure %s to its HTTP response', async (failure, expected, code) => {
    const controller = new SubmitContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    const request = controller.submit('content-1', 'Bearer valid', '127.0.0.1', { revision: 2 });
    await expect(request).rejects.toBeInstanceOf(expected);
    await expect(request).rejects.toMatchObject({ response: { error: { code } } });
  });

  it('preserves unexpected application and verifier failures', async () => {
    const failure = new Error('dependency failed');
    const applicationFailure = new SubmitContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );
    await expect(
      applicationFailure.submit('content-1', 'Bearer valid', '127.0.0.1', { revision: 2 })
    ).rejects.toBe(failure);

    const verifierFailure = new SubmitContentController(
      { execute: vi.fn() },
      { verifyAccessToken: vi.fn().mockRejectedValue(failure) }
    );
    await expect(
      verifierFailure.submit('content-1', 'Bearer valid', '127.0.0.1', { revision: 2 })
    ).rejects.toBe(failure);
  });
});
