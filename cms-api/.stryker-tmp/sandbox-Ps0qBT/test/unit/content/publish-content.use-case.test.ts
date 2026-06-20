// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { Content, PublishRequirementsError } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';
import { UserRole } from '../../../src/modules/users/domain/user-role.js';
import {
  ContentNotFoundError,
  PublishActorInactiveError,
  PublishActorNotFoundError,
  PublishContentForbiddenError,
  PublishContentUseCase
} from '../../../src/modules/content/application/use-cases/publish-content.use-case.js';
import type {
  ContentRepository,
  DomainEventPublisher,
  PersistContentPublicationInput,
  PublishActor,
  PublishActorRepository
} from '../../../src/modules/content/application/ports/out/publish-content-dependencies.port.js';

const now = new Date('2026-06-17T12:00:00.000Z');

class InMemoryContentRepository implements ContentRepository {
  readonly persisted: PersistContentPublicationInput[] = [];

  constructor(private readonly records = new Map<string, { content: Content; revision: number }>()) {}

  findById(id: string): Promise<{ content: Content; revision: number } | null> {
    return Promise.resolve(this.records.get(id) ?? null);
  }

  persistPublication(input: PersistContentPublicationInput): Promise<void> {
    this.persisted.push(input);
    return Promise.resolve();
  }
}

class FailingContentRepository extends InMemoryContentRepository {
  persistPublication(): Promise<void> {
    return Promise.reject(new Error('save failed'));
  }
}

class InMemoryPublishActorRepository implements PublishActorRepository {
  constructor(private readonly actors = new Map<string, PublishActor>()) {}

  findById(id: string): Promise<PublishActor | null> {
    return Promise.resolve(this.actors.get(id) ?? null);
  }
}

class FakeDomainEventPublisher implements DomainEventPublisher {
  readonly batches: unknown[][] = [];

  publishAll(events: unknown[]): Promise<void> {
    this.batches.push(events);
    return Promise.resolve();
  }
}

function publishableContent(id = 'content-1'): Content {
  const content = Content.createDraft({
    id, type: ContentType.Article, title: 'Publishable Article', authorId: 'author-1',
    body: RichTextBody.create('<p>Ready to publish.</p>'),
    seo: SeoMetadata.create({ title: 'Publishable Article', description: 'A publishable summary.' })
  });
  content.submitForReview();
  return content;
}

function incompleteContent(): Content {
  const content = Content.createDraft({
    id: 'content-1', type: ContentType.Article, title: 'Incomplete Article', authorId: 'author-1'
  });
  content.submitForReview();
  return content;
}

function actor(overrides: Partial<PublishActor> = {}): PublishActor {
  return { id: 'editor-1', role: UserRole.Editor, status: 'active', ...overrides };
}

function makeUseCase(options: {
  contents?: ContentRepository;
  actors?: PublishActorRepository;
  events?: FakeDomainEventPublisher;
} = {}) {
  const events = options.events ?? new FakeDomainEventPublisher();
  const ids = ['version-4', 'audit-4'];
  return {
    events,
    publishContent: new PublishContentUseCase({
      contents: options.contents ?? new InMemoryContentRepository(),
      actors: options.actors ?? new InMemoryPublishActorRepository(),
      authorizer: { canPublishContent: (role) => role === 'admin' || role === 'editor' },
      clock: { now: () => now },
      ids: { next: () => ids.shift() ?? 'unexpected-id' },
      events
    })
  };
}

const command = { contentId: 'content-1', actorId: 'editor-1', actorIp: '127.0.0.1' };

describe('PublishContentUseCase', () => {
  it('rejects missing and inactive actors before loading content', async () => {
    const { publishContent } = makeUseCase();
    await expect(publishContent.execute(command)).rejects.toBeInstanceOf(PublishActorNotFoundError);

    const inactive = makeUseCase({
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor({ status: 'deactivated' })]]))
    });
    await expect(inactive.publishContent.execute(command)).rejects.toBeInstanceOf(PublishActorInactiveError);
  });

  it('rejects missing content and unauthorized Authors before mutation', async () => {
    const editor = new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]));
    await expect(makeUseCase({ actors: editor }).publishContent.execute(command))
      .rejects.toBeInstanceOf(ContentNotFoundError);

    const content = publishableContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, { content, revision: 3 }]]));
    const authorUseCase = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor({ role: UserRole.Author })]]))
    });
    await expect(authorUseCase.publishContent.execute(command))
      .rejects.toBeInstanceOf(PublishContentForbiddenError);
    expect(content.status).toBe(ContentStatus.InReview);
    expect(contents.persisted).toEqual([]);
  });

  it('passes domain publish requirement violations through without persistence', async () => {
    const content = incompleteContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, { content, revision: 3 }]]));
    const { publishContent, events } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]))
    });

    await expect(publishContent.execute(command)).rejects.toBeInstanceOf(PublishRequirementsError);
    expect(contents.persisted).toEqual([]);
    expect(events.batches).toEqual([]);
  });

  it('persists a versioned, audited publication before publishing domain events', async () => {
    const content = publishableContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, { content, revision: 3 }]]));
    const { publishContent, events } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]))
    });

    await expect(publishContent.execute(command)).resolves.toEqual({
      id: content.id, status: ContentStatus.Published, revision: 4, publishedAt: now
    });
    expect(contents.persisted).toEqual([expect.objectContaining({
      content,
      expectedRevision: 3,
      nextRevision: 4,
      version: { id: 'version-4', editorId: 'editor-1', versionNumber: 4, createdAt: now },
      audit: {
        id: 'audit-4', actorId: 'editor-1', actorIp: '127.0.0.1',
        action: 'content.published', targetType: 'content', targetId: content.id,
        summary: 'Published article: Publishable Article', occurredAt: now
      }
    })]);
    expect(events.batches).toEqual([[
      { type: 'ContentPublished', contentId: content.id, occurredAt: now }
    ]]);
  });

  it('does not publish domain events when atomic persistence fails', async () => {
    const content = publishableContent();
    const events = new FakeDomainEventPublisher();
    const { publishContent } = makeUseCase({
      contents: new FailingContentRepository(new Map([[content.id, { content, revision: 3 }]])),
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]])),
      events
    });

    await expect(publishContent.execute(command)).rejects.toThrow('save failed');
    expect(events.batches).toEqual([]);
  });
});
