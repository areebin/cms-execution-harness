// @ts-nocheck
import { describe, expect, it, vi } from 'vitest';

import { PrismaDraftPersistence } from '../../../src/modules/content/adapters/out/persistence/prisma-draft.persistence.js';
import type { PersistDraftInput } from '../../../src/modules/content/application/ports/out/create-draft-dependencies.port.js';
import { CreateDraftSlugConflictError } from '../../../src/modules/content/application/use-cases/create-draft.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';

const occurredAt = new Date('2026-06-18T15:00:00.000Z');

function draftInput(complete = false): PersistDraftInput {
  return {
    content: Content.createDraft({
      id: 'content-1',
      type: ContentType.Article,
      title: 'First Article',
      authorId: 'author-1',
      ...(complete
        ? {
            body: RichTextBody.create('<p>Ready.</p>'),
            seo: SeoMetadata.create({
              title: 'First Article',
              description: 'Ready for readers.'
            })
          }
        : {})
    }),
    version: {
      id: 'version-1',
      editorId: 'author-1',
      createdAt: occurredAt
    },
    audit: {
      id: 'audit-1',
      actorId: 'author-1',
      actorIp: '127.0.0.1',
      action: 'content.created',
      targetType: 'content',
      targetId: 'content-1',
      summary: 'Created article draft: First Article',
      occurredAt
    }
  };
}

describe('PrismaDraftPersistence', () => {
  it('checks slug uniqueness within a content type', async () => {
    const findUnique = vi
      .fn()
      .mockResolvedValueOnce({ id: 'content-1' })
      .mockResolvedValueOnce(null);
    const persistence = new PrismaDraftPersistence({
      content: { findUnique },
      $transaction: vi.fn()
    });

    await expect(persistence.slugExists(ContentType.Article, 'first-article')).resolves.toBe(true);
    expect(findUnique).toHaveBeenCalledWith({
      where: { type_slug: { type: 'ARTICLE', slug: 'first-article' } },
      select: { id: true }
    });
    await expect(persistence.slugExists(ContentType.Page, 'about')).resolves.toBe(false);
    expect(findUnique).toHaveBeenLastCalledWith({
      where: { type_slug: { type: 'PAGE', slug: 'about' } },
      select: { id: true }
    });
  });

  it('atomically creates the draft, initial version snapshot, and audit event', async () => {
    const contentCreate = vi.fn().mockResolvedValue(undefined);
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const transaction = vi.fn(async (work: (tx: {
      content: { create: typeof contentCreate };
      contentVersion: { create: typeof versionCreate };
      auditEvent: { create: typeof auditCreate };
    }) => Promise<void>) =>
      work({
        content: { create: contentCreate },
        contentVersion: { create: versionCreate },
        auditEvent: { create: auditCreate }
      })
    );
    const persistence = new PrismaDraftPersistence({
      content: { findUnique: vi.fn() },
      $transaction: transaction
    });

    await persistence.persist(draftInput(true));

    expect(transaction).toHaveBeenCalledOnce();
    expect(contentCreate).toHaveBeenCalledWith({
      data: {
        id: 'content-1',
        type: 'ARTICLE',
        title: 'First Article',
        slug: 'first-article',
        body: '<p>Ready.</p>',
        seoTitle: 'First Article',
        seoDescription: 'Ready for readers.',
        authorId: 'author-1',
        status: 'DRAFT'
      }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-1',
        contentId: 'content-1',
        editorId: 'author-1',
        versionNumber: 1,
        snapshot: {
          type: ContentType.Article,
          title: 'First Article',
          slug: 'first-article',
          body: '<p>Ready.</p>',
          seo: {
            title: 'First Article',
            description: 'Ready for readers.'
          },
          status: ContentStatus.Draft
        },
        createdAt: occurredAt
      }
    });
    expect(auditCreate).toHaveBeenCalledWith({
      data: {
        id: 'audit-1',
        actorId: 'author-1',
        actorIp: '127.0.0.1',
        action: 'content.created',
        targetType: 'content',
        targetId: 'content-1',
        summary: 'Created article draft: First Article',
        createdAt: occurredAt
      }
    });
  });

  it('persists nullable body and SEO fields for a title-only draft', async () => {
    const contentCreate = vi.fn().mockResolvedValue(undefined);
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const persistence = new PrismaDraftPersistence({
      content: { findUnique: vi.fn() },
      $transaction: async (work) =>
        work({
          content: { create: contentCreate },
          contentVersion: { create: versionCreate },
          auditEvent: { create: auditCreate }
        })
    });

    await persistence.persist(draftInput());

    expect(contentCreate).toHaveBeenCalledWith({
      data: {
        id: 'content-1',
        type: 'ARTICLE',
        title: 'First Article',
        slug: 'first-article',
        body: null,
        seoTitle: null,
        seoDescription: null,
        authorId: 'author-1',
        status: 'DRAFT'
      }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-1',
        contentId: 'content-1',
        editorId: 'author-1',
        versionNumber: 1,
        snapshot: {
          type: ContentType.Article,
          title: 'First Article',
          slug: 'first-article',
          body: null,
          seo: null,
          status: ContentStatus.Draft
        },
        createdAt: occurredAt
      }
    });
  });

  it('maps a concurrent unique-slug write to the application conflict error', async () => {
    const persistence = new PrismaDraftPersistence({
      content: { findUnique: vi.fn() },
      $transaction: vi.fn().mockRejectedValue({ code: 'P2002' })
    });

    await expect(persistence.persist(draftInput())).rejects.toBeInstanceOf(
      CreateDraftSlugConflictError
    );
  });

  it('preserves unexpected persistence errors', async () => {
    const failure = new Error('database unavailable');
    const persistence = new PrismaDraftPersistence({
      content: { findUnique: vi.fn() },
      $transaction: vi.fn().mockRejectedValue(failure)
    });

    await expect(persistence.persist(draftInput())).rejects.toBe(failure);
  });
});
