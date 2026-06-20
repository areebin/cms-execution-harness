// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { PublishRequirementsError } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { UserRole } from '../../../src/modules/users/domain/user-role.js';
import {
  ContentNotFoundError,
  PublishActorNotFoundError,
  PublishContentForbiddenError,
  PublishContentUseCase
} from '../../../src/modules/content/application/use-cases/publish-content.use-case.js';
import type {
  Clock,
  ContentRepository,
  DomainEventPublisher,
  PublishActor,
  PublishActorRepository,
  PublishContentAuthorizer,
  TransactionRunner
} from '../../../src/modules/content/application/ports/out/publish-content-dependencies.port.js';

const now = new Date('2026-06-17T12:00:00.000Z');

class InMemoryContentRepository implements ContentRepository {
  readonly saved: Content[] = [];

  constructor(private readonly contents = new Map<string, Content>()) {}

  findById(id: string): Promise<Content | null> {
    return Promise.resolve(this.contents.get(id) ?? null);
  }

  save(content: Content): Promise<void> {
    this.saved.push(content);
    this.contents.set(content.id, content);
    return Promise.resolve();
  }
}

class FailingContentRepository extends InMemoryContentRepository {
  save(): Promise<void> {
    return Promise.reject(new Error('save failed'));
  }
}

class InMemoryPublishActorRepository implements PublishActorRepository {
  constructor(private readonly actors = new Map<string, PublishActor>()) {}

  findById(id: string): Promise<PublishActor | null> {
    return Promise.resolve(this.actors.get(id) ?? null);
  }
}

class FakeClock implements Clock {
  now(): Date {
    return now;
  }
}

class FakeDomainEventPublisher implements DomainEventPublisher {
  readonly batches: unknown[][] = [];

  publishAll(events: unknown[]): Promise<void> {
    this.batches.push(events);
    return Promise.resolve();
  }
}

class FakeTransactionRunner implements TransactionRunner {
  runCount = 0;

  async run<T>(work: () => Promise<T>): Promise<T> {
    this.runCount += 1;
    return work();
  }
}

class RoleBasedPublishAuthorizer implements PublishContentAuthorizer {
  canPublishContent(role: string): boolean {
    return role === 'admin' || role === 'editor';
  }
}

function publishableContent(id = 'content-1'): Content {
  const content = Content.createDraft({
    id,
    type: ContentType.Article,
    title: 'Publishable Article',
    authorId: 'author-1',
    body: RichTextBody.create('<p>Ready to publish.</p>'),
    seo: SeoMetadata.create({
      title: 'Publishable Article',
      description: 'A short publishable article summary.'
    })
  });
  content.submitForReview();
  return content;
}

function incompleteContent(id = 'content-1'): Content {
  const content = Content.createDraft({
    id,
    type: ContentType.Article,
    title: 'Incomplete Article',
    authorId: 'author-1'
  });
  content.submitForReview();
  return content;
}

function actor(overrides: Partial<PublishActor> = {}): PublishActor {
  return {
    id: 'editor-1',
    role: UserRole.Editor,
    ...overrides
  };
}

function makeUseCase(options: {
  contents?: ContentRepository;
  actors?: PublishActorRepository;
  events?: FakeDomainEventPublisher;
  tx?: FakeTransactionRunner;
} = {}) {
  const events = options.events ?? new FakeDomainEventPublisher();
  const tx = options.tx ?? new FakeTransactionRunner();

  return {
    events,
    tx,
    publishContent: new PublishContentUseCase({
      contents: options.contents ?? new InMemoryContentRepository(),
      actors: options.actors ?? new InMemoryPublishActorRepository(),
      authorizer: new RoleBasedPublishAuthorizer(),
      clock: new FakeClock(),
      events,
      tx
    })
  };
}

describe('PublishContentUseCase', () => {
  it('rejects missing content before saving or publishing events', async () => {
    const contents = new InMemoryContentRepository();
    const { publishContent, events } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]))
    });

    await expect(
      publishContent.execute({ contentId: 'missing-content', actorId: 'editor-1' })
    ).rejects.toBeInstanceOf(ContentNotFoundError);

    expect(contents.saved).toEqual([]);
    expect(events.batches).toEqual([]);
  });

  it('rejects missing actors before mutating content', async () => {
    const content = publishableContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, content]]));
    const { publishContent, events } = makeUseCase({ contents });

    await expect(
      publishContent.execute({ contentId: content.id, actorId: 'missing-user' })
    ).rejects.toBeInstanceOf(PublishActorNotFoundError);

    expect(content.status).toBe(ContentStatus.InReview);
    expect(contents.saved).toEqual([]);
    expect(events.batches).toEqual([]);
  });

  it('rejects an unauthorized Author before mutating content', async () => {
    const content = publishableContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, content]]));
    const { publishContent, events } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['author-1', actor({ id: 'author-1', role: UserRole.Author })]]))
    });

    await expect(
      publishContent.execute({ contentId: content.id, actorId: 'author-1' })
    ).rejects.toBeInstanceOf(PublishContentForbiddenError);

    expect(content.status).toBe(ContentStatus.InReview);
    expect(contents.saved).toEqual([]);
    expect(events.batches).toEqual([]);
  });

  it('passes domain publish requirement violations through without saving', async () => {
    const content = incompleteContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, content]]));
    const { publishContent, events } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]))
    });

    await expect(
      publishContent.execute({ contentId: content.id, actorId: 'editor-1' })
    ).rejects.toBeInstanceOf(PublishRequirementsError);

    expect(contents.saved).toEqual([]);
    expect(events.batches).toEqual([]);
  });

  it('saves published content and publishes events after a successful save', async () => {
    const content = publishableContent();
    const contents = new InMemoryContentRepository(new Map([[content.id, content]]));
    const { publishContent, events, tx } = makeUseCase({
      contents,
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]]))
    });

    const result = await publishContent.execute({ contentId: content.id, actorId: 'editor-1' });

    expect(result).toEqual({
      contentId: content.id,
      status: ContentStatus.Published,
      publishedAt: now
    });
    expect(tx.runCount).toBe(1);
    expect(contents.saved).toEqual([content]);
    expect(events.batches).toEqual([
      [
        {
          type: 'ContentPublished',
          contentId: content.id,
          occurredAt: now
        }
      ]
    ]);
  });

  it('does not publish domain events when saving fails', async () => {
    const content = publishableContent();
    const events = new FakeDomainEventPublisher();
    const { publishContent } = makeUseCase({
      contents: new FailingContentRepository(new Map([[content.id, content]])),
      actors: new InMemoryPublishActorRepository(new Map([['editor-1', actor()]])),
      events
    });

    await expect(
      publishContent.execute({ contentId: content.id, actorId: 'editor-1' })
    ).rejects.toThrow('save failed');

    expect(events.batches).toEqual([]);
  });
});
