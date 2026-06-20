import { describe, expect, it } from 'vitest';

import type {
  EditableContentRecord,
  PersistDraftUpdateInput,
  UpdateDraftAuthorizer,
  UpdateDraftRepository
} from '../../../src/modules/content/application/ports/out/update-draft-dependencies.port.js';
import {
  UpdateDraftActorInactiveError,
  UpdateDraftActorNotFoundError,
  UpdateDraftForbiddenError,
  UpdateDraftNotFoundError,
  UpdateDraftRevisionConflictError,
  UpdateDraftSlugConflictError,
  UpdateDraftUseCase
} from '../../../src/modules/content/application/use-cases/update-draft.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { Slug } from '../../../src/modules/content/domain/slug.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';

const now = new Date('2026-06-18T18:00:00.000Z');

class InMemoryUpdateRepository implements UpdateDraftRepository {
  readonly writes: PersistDraftUpdateInput[] = [];

  constructor(
    private readonly record: EditableContentRecord | null,
    private readonly slugConflict = false
  ) {}

  findById(): Promise<EditableContentRecord | null> {
    return Promise.resolve(this.record);
  }

  slugExistsExcluding(): Promise<boolean> {
    return Promise.resolve(this.slugConflict);
  }

  persistUpdate(input: PersistDraftUpdateInput): Promise<void> {
    this.writes.push(input);
    return Promise.resolve();
  }
}

const ownContentAuthorizer: UpdateDraftAuthorizer = {
  canEditContent: ({ role, actorId, authorId }) =>
    role === 'admin' || role === 'editor' || actorId === authorId
};

function editableRecord(overrides: Partial<EditableContentRecord> = {}): EditableContentRecord {
  return {
    content: Content.rehydrate({
      id: 'content-1',
      type: ContentType.Article,
      title: 'Original title',
      authorId: 'author-1',
      slug: Slug.create('original-title'),
      body: null,
      seo: null,
      status: ContentStatus.Draft,
      publishedAt: null
    }),
    revision: 1,
    ...overrides
  };
}

function makeUseCase(options: {
  actor?: { id: string; role: string; status: 'active' | 'deactivated' } | null;
  record?: EditableContentRecord | null;
  repository?: InMemoryUpdateRepository;
  authorizer?: UpdateDraftAuthorizer;
  sanitizer?: { sanitize(body: string): string };
} = {}) {
  const repository = options.repository ?? new InMemoryUpdateRepository(
    options.record === undefined ? editableRecord() : options.record
  );
  let idIndex = 0;
  const ids = ['version-2', 'audit-2'];
  return {
    repository,
    updateDraft: new UpdateDraftUseCase({
      actors: {
        findById: () => Promise.resolve(
          options.actor === undefined
            ? { id: 'author-1', role: 'author', status: 'active' }
            : options.actor
        )
      },
      authorizer: options.authorizer ?? ownContentAuthorizer,
      clock: { now: () => now },
      ids: {
        next: () => {
          const id = ids[idIndex];
          idIndex += 1;
          if (id === undefined) throw new Error('No fake id configured');
          return id;
        }
      },
      repository,
      sanitizer: options.sanitizer ?? {
        sanitize: (body) => body.replace(/<script>.*?<\/script>/gu, '')
      }
    })
  };
}

const command = {
  actorId: 'author-1',
  actorIp: '127.0.0.1',
  contentId: 'content-1',
  revision: 1,
  title: 'Revised title',
  slug: 'revised-title',
  body: '<p>Safe.</p><script>unsafe()</script>',
  seoTitle: 'Revised title for search',
  seoDescription: 'A concise description for search and social previews.'
};
const commandWithoutSeo = {
  actorId: command.actorId,
  actorIp: command.actorIp,
  contentId: command.contentId,
  revision: command.revision,
  title: command.title,
  slug: command.slug,
  body: command.body
};

describe('UpdateDraftUseCase', () => {
  it('rejects missing and deactivated actors before reading content', async () => {
    const missing = makeUseCase({ actor: null });
    await expect(missing.updateDraft.execute(command)).rejects.toBeInstanceOf(
      UpdateDraftActorNotFoundError
    );
    expect(missing.repository.writes).toEqual([]);

    const inactive = makeUseCase({
      actor: { id: 'author-1', role: 'author', status: 'deactivated' }
    });
    await expect(inactive.updateDraft.execute(command)).rejects.toBeInstanceOf(
      UpdateDraftActorInactiveError
    );
  });

  it('rejects missing content and edits by an author who does not own it', async () => {
    const missing = makeUseCase({ record: null });
    await expect(missing.updateDraft.execute(command)).rejects.toBeInstanceOf(
      UpdateDraftNotFoundError
    );

    const forbidden = makeUseCase({
      actor: { id: 'author-2', role: 'author', status: 'active' }
    });
    await expect(
      forbidden.updateDraft.execute({ ...command, actorId: 'author-2' })
    ).rejects.toBeInstanceOf(UpdateDraftForbiddenError);
    expect(forbidden.repository.writes).toEqual([]);
  });

  it('rejects stale revisions and slug collisions before writing', async () => {
    const stale = makeUseCase();
    await expect(
      stale.updateDraft.execute({ ...command, revision: 0 })
    ).rejects.toBeInstanceOf(UpdateDraftRevisionConflictError);

    const repository = new InMemoryUpdateRepository(editableRecord(), true);
    const conflicting = makeUseCase({ repository });
    await expect(conflicting.updateDraft.execute(command)).rejects.toBeInstanceOf(
      UpdateDraftSlugConflictError
    );
    expect(repository.writes).toEqual([]);
  });

  it('sanitizes and atomically persists the edit, next version, and audit event', async () => {
    const { updateDraft, repository } = makeUseCase();

    await expect(updateDraft.execute(command)).resolves.toEqual({
      id: 'content-1',
      revision: 2,
      savedAt: now
    });
    expect(repository.writes).toHaveLength(1);
    expect(repository.writes[0]).toMatchObject({
      expectedRevision: 1,
      nextRevision: 2,
      content: {
        id: 'content-1',
        title: 'Revised title',
        status: ContentStatus.Draft
      },
      version: { id: 'version-2', editorId: 'author-1', versionNumber: 2, createdAt: now },
      audit: {
        id: 'audit-2',
        actorId: 'author-1',
        actorIp: '127.0.0.1',
        action: 'content.updated',
        targetId: 'content-1',
        occurredAt: now
      }
    });
    expect(repository.writes[0]?.content.body?.value).toBe('<p>Safe.</p>');
    expect(repository.writes[0]?.content.seo).toEqual({
      title: 'Revised title for search',
      description: 'A concise description for search and social previews.'
    });
  });

  it('allows an editor to update another author\'s draft and clear its optional body', async () => {
    const { updateDraft, repository } = makeUseCase({
      actor: { id: 'editor-1', role: 'editor', status: 'active' }
    });

    await updateDraft.execute({ ...command, actorId: 'editor-1', body: '   ' });

    expect(repository.writes[0]?.content.body).toBeNull();
  });

  it('stores a null body when sanitization removes all submitted markup', async () => {
    const { updateDraft, repository } = makeUseCase({
      sanitizer: { sanitize: () => '   ' }
    });

    await updateDraft.execute({ ...command, body: '<script>unsafe()</script>' });

    expect(repository.writes[0]?.content.body).toBeNull();
  });

  it('preserves stored SEO metadata when legacy clients omit both SEO fields', async () => {
    const content = editableRecord().content;
    content.editDraft({
      title: content.title,
      slug: content.slug,
      body: content.body,
      seo: SeoMetadata.create({ title: 'Stored title', description: 'Stored description.' })
    });
    const { updateDraft, repository } = makeUseCase({
      record: { content, revision: 1 }
    });

    await updateDraft.execute(commandWithoutSeo);

    expect(repository.writes[0]?.content.seo).toEqual({
      title: 'Stored title', description: 'Stored description.'
    });
  });

  it('supports partial SEO updates using stored or empty values for omitted fields', async () => {
    const existing = editableRecord().content;
    existing.editDraft({
      title: existing.title,
      slug: existing.slug,
      body: existing.body,
      seo: SeoMetadata.create({ title: 'Stored title', description: 'Stored description.' })
    });
    const first = makeUseCase({ record: { content: existing, revision: 1 } });
    await first.updateDraft.execute({ ...commandWithoutSeo, seoDescription: 'New description.' });
    expect(first.repository.writes[0]?.content.seo).toEqual({
      title: 'Stored title', description: 'New description.'
    });

    const second = makeUseCase();
    await second.updateDraft.execute({ ...commandWithoutSeo, seoTitle: 'Only a title' });
    expect(second.repository.writes[0]?.content.seo).toEqual({
      title: 'Only a title', description: ''
    });
  });
});
