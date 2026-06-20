// @ts-nocheck
import { describe, expect, it } from 'vitest';

import type {
  CreateDraftActor,
  CreateDraftActorRepository,
  CreateDraftAuthorizer,
  DraftPersistence,
  PersistDraftInput,
  UniqueIdGenerator
} from '../../../src/modules/content/application/ports/out/create-draft-dependencies.port.js';
import {
  CreateDraftActorInactiveError,
  CreateDraftActorNotFoundError,
  CreateDraftForbiddenError,
  CreateDraftSlugConflictError,
  CreateDraftUseCase
} from '../../../src/modules/content/application/use-cases/create-draft.use-case.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { ContentAccessPolicy } from '../../../src/modules/users/application/policies/content-access.policy.js';
import { UserRole } from '../../../src/modules/users/domain/user-role.js';

const now = new Date('2026-06-18T15:00:00.000Z');

class InMemoryActorRepository implements CreateDraftActorRepository {
  constructor(private readonly actor: CreateDraftActor | null) {}

  findById(): Promise<CreateDraftActor | null> {
    return Promise.resolve(this.actor);
  }
}

class RecordingDraftPersistence implements DraftPersistence {
  readonly writes: PersistDraftInput[] = [];

  constructor(private readonly conflicting = false) {}

  slugExists(): Promise<boolean> {
    return Promise.resolve(this.conflicting);
  }

  persist(input: PersistDraftInput): Promise<void> {
    this.writes.push(input);
    return Promise.resolve();
  }
}

class SequenceIdGenerator implements UniqueIdGenerator {
  private index = 0;

  constructor(private readonly values: string[]) {}

  next(): string {
    const value = this.values[this.index];
    this.index += 1;
    if (value === undefined) {
      throw new Error('No fake id configured');
    }
    return value;
  }
}

const authorizer: CreateDraftAuthorizer = new ContentAccessPolicy();

function makeUseCase(
  actor: CreateDraftActor | null,
  persistence = new RecordingDraftPersistence()
): { createDraft: CreateDraftUseCase; persistence: RecordingDraftPersistence } {
  return {
    createDraft: new CreateDraftUseCase({
      actors: new InMemoryActorRepository(actor),
      authorizer,
      clock: { now: () => now },
      ids: new SequenceIdGenerator(['content-1', 'version-1', 'audit-1']),
      persistence
    }),
    persistence
  };
}

describe('CreateDraftUseCase', () => {
  it('exposes stable application error identities', () => {
    expect(new CreateDraftActorNotFoundError()).toMatchObject({
      name: 'CreateDraftActorNotFoundError',
      message: 'Draft actor not found'
    });
    expect(new CreateDraftActorInactiveError()).toMatchObject({
      name: 'CreateDraftActorInactiveError',
      message: 'Draft actor is inactive'
    });
    expect(new CreateDraftForbiddenError()).toMatchObject({
      name: 'CreateDraftForbiddenError',
      message: 'Actor is not allowed to create content'
    });
    expect(new CreateDraftSlugConflictError()).toMatchObject({
      name: 'CreateDraftSlugConflictError',
      message: 'Content slug already exists'
    });
  });

  it('rejects a missing actor without writing', async () => {
    const { createDraft, persistence } = makeUseCase(null);

    await expect(
      createDraft.execute({ actorId: 'missing', actorIp: '127.0.0.1', type: ContentType.Article, title: 'First article' })
    ).rejects.toBeInstanceOf(CreateDraftActorNotFoundError);
    expect(persistence.writes).toEqual([]);
  });

  it('rejects a deactivated actor without writing', async () => {
    const { createDraft, persistence } = makeUseCase({
      id: 'author-1',
      role: UserRole.Author,
      status: 'deactivated'
    });

    await expect(
      createDraft.execute({ actorId: 'author-1', actorIp: '127.0.0.1', type: ContentType.Article, title: 'First article' })
    ).rejects.toBeInstanceOf(CreateDraftActorInactiveError);
    expect(persistence.writes).toEqual([]);
  });

  it('rejects an actor that is not authorized to create content', async () => {
    const denyAll: CreateDraftAuthorizer = { canCreateContent: () => false };
    const persistence = new RecordingDraftPersistence();
    const createDraft = new CreateDraftUseCase({
      actors: new InMemoryActorRepository({ id: 'author-1', role: UserRole.Author, status: 'active' }),
      authorizer: denyAll,
      clock: { now: () => now },
      ids: new SequenceIdGenerator(['unused']),
      persistence
    });

    await expect(
      createDraft.execute({ actorId: 'author-1', actorIp: '127.0.0.1', type: ContentType.Article, title: 'First article' })
    ).rejects.toBeInstanceOf(CreateDraftForbiddenError);
    expect(persistence.writes).toEqual([]);
  });

  it('rejects a slug collision before writing', async () => {
    const persistence = new RecordingDraftPersistence(true);
    const { createDraft } = makeUseCase(
      { id: 'author-1', role: UserRole.Author, status: 'active' },
      persistence
    );

    await expect(
      createDraft.execute({
        actorId: 'author-1',
        actorIp: '127.0.0.1',
        type: ContentType.Article,
        title: 'First article',
        slug: 'existing-article'
      })
    ).rejects.toBeInstanceOf(CreateDraftSlugConflictError);
    expect(persistence.writes).toEqual([]);
  });

  it('persists a draft, initial version, and audit event as one write', async () => {
    const { createDraft, persistence } = makeUseCase({
      id: 'author-1',
      role: UserRole.Author,
      status: 'active'
    });

    const result = await createDraft.execute({
      actorId: 'author-1',
      actorIp: '127.0.0.1',
      type: ContentType.Article,
      title: '  First Article  '
    });

    expect(result).toEqual({
      id: 'content-1',
      type: ContentType.Article,
      title: 'First Article',
      slug: 'first-article',
      status: ContentStatus.Draft,
      authorId: 'author-1',
      revision: 1
    });
    expect(persistence.writes).toHaveLength(1);
    expect(persistence.writes[0]).toMatchObject({
      content: {
        id: 'content-1',
        type: ContentType.Article,
        title: 'First Article',
        authorId: 'author-1',
        status: ContentStatus.Draft
      },
      version: {
        id: 'version-1',
        editorId: 'author-1',
        createdAt: now
      },
      audit: {
        id: 'audit-1',
        actorId: 'author-1',
        actorIp: '127.0.0.1',
        action: 'content.created',
        targetType: 'content',
        targetId: 'content-1',
        occurredAt: now
      }
    });
  });
});
