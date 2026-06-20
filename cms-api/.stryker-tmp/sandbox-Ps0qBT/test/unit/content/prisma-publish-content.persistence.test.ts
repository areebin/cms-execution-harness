// @ts-nocheck
import { describe, expect, it, vi } from 'vitest';

import { PrismaPublishContentPersistence } from '../../../src/modules/content/adapters/out/persistence/prisma-publish-content.persistence.js';
import type { PersistContentPublicationInput } from '../../../src/modules/content/application/ports/out/publish-content-dependencies.port.js';
import { PublishContentRevisionConflictError } from '../../../src/modules/content/application/use-cases/publish-content.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';
import { Slug } from '../../../src/modules/content/domain/slug.js';

const publishedAt = new Date('2026-06-19T04:00:00.000Z');

function publicationInput(): PersistContentPublicationInput {
  const content = Content.rehydrate({
    id: 'content-1', type: ContentType.Article, title: 'Ready to publish', authorId: 'author-1',
    slug: Slug.create('ready-to-publish'), body: RichTextBody.create('<p>Ready.</p>'),
    seo: SeoMetadata.create({ title: 'Ready to publish', description: 'Ready for readers.' }),
    status: ContentStatus.InReview, publishedAt: null
  });
  content.publish(publishedAt);
  return {
    content, expectedRevision: 3, nextRevision: 4,
    version: { id: 'version-4', editorId: 'editor-1', versionNumber: 4, createdAt: publishedAt },
    audit: {
      id: 'audit-4', actorId: 'editor-1', actorIp: '127.0.0.1', action: 'content.published',
      targetType: 'content', targetId: 'content-1', summary: 'Published article: Ready to publish',
      occurredAt: publishedAt
    }
  };
}

describe('PrismaPublishContentPersistence', () => {
  it('delegates reads to the persisted content reader', async () => {
    const record = { content: publicationInput().content, revision: 3 };
    const findById = vi.fn().mockResolvedValue(record);
    const persistence = new PrismaPublishContentPersistence({ findById }, { $transaction: vi.fn() });

    await expect(persistence.findById('content-1')).resolves.toBe(record);
    expect(findById).toHaveBeenCalledWith('content-1');
  });

  it('claims the reviewed revision and atomically appends version and audit records', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const persistence = new PrismaPublishContentPersistence(
      { findById: vi.fn() },
      { $transaction: (work) => work({
        content: { updateMany }, contentVersion: { create: versionCreate },
        auditEvent: { create: auditCreate }
      }) }
    );

    await persistence.persistPublication(publicationInput());

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'content-1', revision: 3, status: 'IN_REVIEW' },
      data: { status: 'PUBLISHED', publishedAt, revision: 4 }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-4', contentId: 'content-1', editorId: 'editor-1', versionNumber: 4,
        snapshot: {
          type: ContentType.Article, title: 'Ready to publish', slug: 'ready-to-publish',
          body: '<p>Ready.</p>',
          seo: { title: 'Ready to publish', description: 'Ready for readers.' },
          status: ContentStatus.Published
        },
        createdAt: publishedAt
      }
    });
    expect(auditCreate).toHaveBeenCalledWith({
      data: {
        id: 'audit-4', actorId: 'editor-1', actorIp: '127.0.0.1',
        action: 'content.published', targetType: 'content', targetId: 'content-1',
        summary: 'Published article: Ready to publish', createdAt: publishedAt
      }
    });
  });

  it('rejects a concurrent state or revision change before history is appended', async () => {
    const versionCreate = vi.fn();
    const persistence = new PrismaPublishContentPersistence(
      { findById: vi.fn() },
      { $transaction: (work) => work({
        content: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
        contentVersion: { create: versionCreate }, auditEvent: { create: vi.fn() }
      }) }
    );

    await expect(persistence.persistPublication(publicationInput()))
      .rejects.toBeInstanceOf(PublishContentRevisionConflictError);
    expect(versionCreate).not.toHaveBeenCalled();
  });
});
