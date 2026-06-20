import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { ContentController } from '../../../src/modules/content/adapters/in/http/content.controller.js';
import { InvalidAccessTokenError } from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';
import {
  CreateDraftActorInactiveError,
  CreateDraftActorNotFoundError,
  CreateDraftForbiddenError,
  CreateDraftSlugConflictError
} from '../../../src/modules/content/application/use-cases/create-draft.use-case.js';
import {
  UpdateDraftActorInactiveError,
  UpdateDraftActorNotFoundError,
  UpdateDraftForbiddenError,
  UpdateDraftNotFoundError,
  UpdateDraftRevisionConflictError,
  UpdateDraftSlugConflictError
} from '../../../src/modules/content/application/use-cases/update-draft.use-case.js';
import { ContentNotEditableError } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';

const result = {
  id: 'content-1',
  type: ContentType.Article,
  title: 'First Article',
  slug: 'first-article',
  status: ContentStatus.Draft,
  authorId: 'author-1',
  revision: 1
};

describe('ContentController', () => {
  const unusedUpdate = { execute: vi.fn() };

  it('creates a draft for the actor from the verified bearer token', async () => {
    const execute = vi.fn().mockResolvedValue(result);
    const verifyAccessToken = vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' });
    const controller = new ContentController({ execute }, unusedUpdate, { verifyAccessToken });

    await expect(
      controller.createDraft(
        'Bearer signed-access-token',
        '127.0.0.1',
        { type: 'article', title: 'First Article', slug: 'custom-article' }
      )
    ).resolves.toEqual(result);
    expect(verifyAccessToken).toHaveBeenCalledWith('signed-access-token');
    expect(execute).toHaveBeenCalledWith({
      actorId: 'author-1',
      actorIp: '127.0.0.1',
      type: ContentType.Article,
      title: 'First Article',
      slug: 'custom-article'
    });
  });

  it('rejects missing and invalid bearer credentials', async () => {
    const execute = vi.fn();
    const verifier = { verifyAccessToken: vi.fn().mockRejectedValue(new InvalidAccessTokenError()) };
    const controller = new ContentController({ execute }, unusedUpdate, verifier);

    await expect(
      controller.createDraft(undefined, '127.0.0.1', { type: 'article', title: 'First Article' })
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      controller.createDraft(undefined, '127.0.0.1', { type: 'article', title: 'First Article' })
    ).rejects.toMatchObject({
      response: {
        error: { code: 'authentication_failed', message: 'Access token is invalid' }
      }
    });
    await expect(
      controller.createDraft('Bearer invalid', '127.0.0.1', {
        type: 'article',
        title: 'First Article'
      })
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(execute).not.toHaveBeenCalled();
  });

  it('rejects malformed create requests before invoking the application', async () => {
    const execute = vi.fn();
    const controller = new ContentController(
      { execute },
      unusedUpdate,
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    await expect(
      controller.createDraft('Bearer valid', '127.0.0.1', { type: 'unknown', title: '' })
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.createDraft('Bearer valid', '127.0.0.1', { type: 'unknown', title: '' })
    ).rejects.toMatchObject({
      response: {
        error: { code: 'invalid_request', message: 'Content type and title are required' }
      }
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it.each([
    [new CreateDraftActorNotFoundError(), UnauthorizedException, 'authentication_failed', 'Access token is invalid'],
    [new CreateDraftActorInactiveError(), UnauthorizedException, 'authentication_failed', 'Access token is invalid'],
    [new CreateDraftForbiddenError(), ForbiddenException, 'forbidden', 'Not authorized to create content'],
    [new CreateDraftSlugConflictError(), ConflictException, 'slug_conflict', 'Content slug already exists']
  ])('maps application error %s to its HTTP boundary response', async (failure, expected, code, message) => {
    const controller = new ContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      unusedUpdate,
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    await expect(
      controller.createDraft('Bearer valid', '127.0.0.1', {
        type: 'article',
        title: 'First Article'
      })
    ).rejects.toBeInstanceOf(expected);
    await expect(
      controller.createDraft('Bearer valid', '127.0.0.1', {
        type: 'article',
        title: 'First Article'
      })
    ).rejects.toMatchObject({ response: { error: { code, message } } });
  });

  it('preserves unexpected application errors', async () => {
    const failure = new Error('dependency failed');
    const controller = new ContentController(
      { execute: vi.fn().mockRejectedValue(failure) },
      unusedUpdate,
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    await expect(
      controller.createDraft('Bearer valid', '127.0.0.1', {
        type: 'article',
        title: 'First Article'
      })
    ).rejects.toBe(failure);
  });

  it('preserves unexpected access-token verifier errors', async () => {
    const failure = new Error('verification dependency failed');
    const controller = new ContentController(
      { execute: vi.fn() },
      unusedUpdate,
      { verifyAccessToken: vi.fn().mockRejectedValue(failure) }
    );

    await expect(
      controller.createDraft('Bearer token', '127.0.0.1', {
        type: 'article',
        title: 'First Article'
      })
    ).rejects.toBe(failure);
  });

  it('updates a draft for the actor from the verified bearer token', async () => {
    const savedAt = new Date('2026-06-19T01:00:00.000Z');
    const execute = vi.fn().mockResolvedValue({ id: 'content-1', revision: 2, savedAt });
    const verifyAccessToken = vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' });
    const controller = new ContentController(
      { execute: vi.fn() },
      { execute },
      { verifyAccessToken }
    );

    await expect(
      controller.updateDraft('content-1', 'Bearer signed-access-token', '127.0.0.1', {
        revision: 1,
        title: 'Revised title',
        slug: 'revised-title',
        body: '<p>Safe.</p>',
        seoTitle: 'Search title',
        seoDescription: 'Search description.'
      })
    ).resolves.toEqual({ id: 'content-1', revision: 2, savedAt });
    expect(execute).toHaveBeenCalledWith({
      actorId: 'author-1',
      actorIp: '127.0.0.1',
      contentId: 'content-1',
      revision: 1,
      title: 'Revised title',
      slug: 'revised-title',
      body: '<p>Safe.</p>',
      seoTitle: 'Search title',
      seoDescription: 'Search description.'
    });
  });

  it('rejects malformed update requests before invoking the application', async () => {
    const execute = vi.fn();
    const controller = new ContentController(
      { execute: vi.fn() },
      { execute },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    await expect(
      controller.updateDraft('content-1', 'Bearer valid', '127.0.0.1', {
        revision: 0,
        title: '',
        slug: 'Bad Slug'
      })
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.updateDraft('content-1', 'Bearer valid', '127.0.0.1', {
        revision: 1,
        title: 'Valid title',
        slug: 'valid-title',
        body: '',
        seoTitle: 'x'.repeat(71),
        seoDescription: 'Valid description'
      })
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(execute).not.toHaveBeenCalled();
  });

  it.each([
    [new UpdateDraftActorNotFoundError(), UnauthorizedException, 'authentication_failed'],
    [new UpdateDraftActorInactiveError(), UnauthorizedException, 'authentication_failed'],
    [new UpdateDraftNotFoundError(), NotFoundException, 'content_not_found'],
    [new UpdateDraftForbiddenError(), ForbiddenException, 'forbidden'],
    [new UpdateDraftRevisionConflictError(), ConflictException, 'revision_conflict'],
    [new UpdateDraftSlugConflictError(), ConflictException, 'slug_conflict'],
    [new ContentNotEditableError(ContentStatus.Published), ConflictException, 'content_not_editable']
  ])('maps update failure %s to %s', async (failure, expected, code) => {
    const controller = new ContentController(
      { execute: vi.fn() },
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    const request = controller.updateDraft('content-1', 'Bearer valid', '127.0.0.1', {
      revision: 1,
      title: 'Revised title',
      slug: 'revised-title',
      body: ''
    });
    await expect(request).rejects.toBeInstanceOf(expected);
    await expect(request).rejects.toMatchObject({ response: { error: { code } } });
  });

  it('preserves unexpected update application errors', async () => {
    const failure = new Error('update dependency failed');
    const controller = new ContentController(
      { execute: vi.fn() },
      { execute: vi.fn().mockRejectedValue(failure) },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'author-1', role: 'author' }) }
    );

    await expect(
      controller.updateDraft('content-1', 'Bearer valid', '127.0.0.1', {
        revision: 1,
        title: 'Revised title',
        slug: 'revised-title',
        body: ''
      })
    ).rejects.toBe(failure);
  });
});
