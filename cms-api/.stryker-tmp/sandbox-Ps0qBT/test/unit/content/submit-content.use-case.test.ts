// @ts-nocheck
import { describe, expect, it } from 'vitest';

import type {
  PersistContentSubmissionInput,
  SubmitContentRepository
} from '../../../src/modules/content/application/ports/out/submit-content-dependencies.port.js';
import {
  SubmitContentActorInactiveError,
  SubmitContentActorNotFoundError,
  SubmitContentForbiddenError,
  SubmitContentNotFoundError,
  SubmitContentRevisionConflictError,
  SubmitContentUseCase
} from '../../../src/modules/content/application/use-cases/submit-content.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { Slug } from '../../../src/modules/content/domain/slug.js';

const now = new Date('2026-06-19T03:00:00.000Z');

class InMemorySubmitRepository implements SubmitContentRepository {
  readonly writes: PersistContentSubmissionInput[] = [];

  constructor(private readonly record: { content: Content; revision: number } | null) {}

  findById(): Promise<{ content: Content; revision: number } | null> {
    return Promise.resolve(this.record);
  }

  persistSubmission(input: PersistContentSubmissionInput): Promise<void> {
    this.writes.push(input);
    return Promise.resolve();
  }
}

function draftRecord() {
  return {
    content: Content.rehydrate({
      id: 'content-1',
      type: ContentType.Article,
      title: 'Ready for review',
      authorId: 'author-1',
      slug: Slug.create('ready-for-review'),
      body: null,
      seo: null,
      status: ContentStatus.Draft,
      publishedAt: null
    }),
    revision: 2
  };
}

function makeUseCase(options: {
  actor?: { id: string; role: string; status: 'active' | 'deactivated' } | null;
  record?: ReturnType<typeof draftRecord> | null;
} = {}) {
  const repository = new InMemorySubmitRepository(
    options.record === undefined ? draftRecord() : options.record
  );
  const ids = ['version-3', 'audit-3'];
  let idIndex = 0;
  return {
    repository,
    submit: new SubmitContentUseCase({
      actors: {
        findById: () => Promise.resolve(
          options.actor === undefined
            ? { id: 'author-1', role: 'author', status: 'active' }
            : options.actor
        )
      },
      authorizer: {
        canSubmitForReview: ({ role, actorId, authorId }) =>
          role === 'admin' || role === 'editor' || actorId === authorId
      },
      clock: { now: () => now },
      ids: {
        next: () => {
          const id = ids[idIndex++];
          if (id === undefined) throw new Error('No fake id configured');
          return id;
        }
      },
      repository
    })
  };
}

const command = {
  actorId: 'author-1',
  actorIp: '127.0.0.1',
  contentId: 'content-1',
  revision: 2
};

describe('SubmitContentUseCase', () => {
  it('rejects missing and inactive actors', async () => {
    await expect(makeUseCase({ actor: null }).submit.execute(command)).rejects.toBeInstanceOf(
      SubmitContentActorNotFoundError
    );
    await expect(
      makeUseCase({ actor: { id: 'author-1', role: 'author', status: 'deactivated' } })
        .submit.execute(command)
    ).rejects.toBeInstanceOf(SubmitContentActorInactiveError);
  });

  it('rejects missing content, non-owners, and stale revisions without writing', async () => {
    const missing = makeUseCase({ record: null });
    await expect(missing.submit.execute(command)).rejects.toBeInstanceOf(
      SubmitContentNotFoundError
    );

    const forbidden = makeUseCase({ actor: { id: 'author-2', role: 'author', status: 'active' } });
    await expect(
      forbidden.submit.execute({ ...command, actorId: 'author-2' })
    ).rejects.toBeInstanceOf(SubmitContentForbiddenError);
    expect(forbidden.repository.writes).toEqual([]);

    const stale = makeUseCase();
    await expect(
      stale.submit.execute({ ...command, revision: 1 })
    ).rejects.toBeInstanceOf(SubmitContentRevisionConflictError);
    expect(stale.repository.writes).toEqual([]);
  });

  it('transitions the draft and atomically persists its version and audit event', async () => {
    const { submit, repository } = makeUseCase();

    await expect(submit.execute(command)).resolves.toEqual({
      id: 'content-1',
      status: ContentStatus.InReview,
      revision: 3,
      submittedAt: now
    });
    expect(repository.writes).toHaveLength(1);
    expect(repository.writes[0]).toMatchObject({
      expectedRevision: 2,
      nextRevision: 3,
      content: { id: 'content-1', status: ContentStatus.InReview },
      version: { id: 'version-3', editorId: 'author-1', versionNumber: 3, createdAt: now },
      audit: {
        id: 'audit-3', actorId: 'author-1', actorIp: '127.0.0.1',
        action: 'content.submitted', targetId: 'content-1', occurredAt: now
      }
    });
  });

  it('allows editors to submit another author\'s draft', async () => {
    const { submit, repository } = makeUseCase({
      actor: { id: 'editor-1', role: 'editor', status: 'active' }
    });

    await submit.execute({ ...command, actorId: 'editor-1' });

    expect(repository.writes[0]?.version.editorId).toBe('editor-1');
  });
});
