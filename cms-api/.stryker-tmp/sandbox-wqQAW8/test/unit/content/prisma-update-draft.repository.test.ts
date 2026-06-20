// @ts-nocheck
import { describe, expect, it, vi } from 'vitest';

import {
  PrismaUpdateDraftRepository,
  type PrismaUpdateDraftDataSource
} from '../../../src/modules/content/adapters/out/persistence/prisma-update-draft.repository.js';
import type { PersistDraftUpdateInput } from '../../../src/modules/content/application/ports/out/update-draft-dependencies.port.js';
import {
  UpdateDraftRevisionConflictError,
  UpdateDraftSlugConflictError
} from '../../../src/modules/content/application/use-cases/update-draft.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';
import { Slug } from '../../../src/modules/content/domain/slug.js';

const savedAt = new Date('2026-06-18T18:00:00.000Z');

function updateInput(): PersistDraftUpdateInput {
  return {
    content: Content.rehydrate({
      id: 'content-1',
      type: ContentType.Article,
      title: 'Revised title',
      authorId: 'author-1',
      slug: Slug.create('revised-title'),
      body: RichTextBody.create('<p>Safe.</p>'),
      seo: null,
      status: ContentStatus.Draft,
      publishedAt: null
    }),
    expectedRevision: 1,
    nextRevision: 2,
    version: { id: 'version-2', editorId: 'editor-1', versionNumber: 2, createdAt: savedAt },
    audit: {
      id: 'audit-2', actorId: 'editor-1', actorIp: '127.0.0.1', action: 'content.updated',
      targetType: 'content', targetId: 'content-1', summary: 'Updated article draft', occurredAt: savedAt
    }
  };
}

describe('PrismaUpdateDraftRepository', () => {
  it('rehydrates an editable persisted content record', async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'ARTICLE', title: 'Original', slug: 'original', body: null,
      seoTitle: null, seoDescription: null, authorId: 'author-1', status: 'DRAFT',
      publishedAt: null, revision: 1
    });
    const repository = new PrismaUpdateDraftRepository({
      content: { findUnique, findFirst: vi.fn() },
      $transaction: vi.fn()
    });

    const record = await repository.findById('content-1');

    expect(record?.revision).toBe(1);
    expect(record?.content).toMatchObject({
      id: 'content-1', type: ContentType.Article, title: 'Original', status: ContentStatus.Draft
    });
    expect(record?.content.body).toBeNull();
  });

  it('returns null for missing content and checks slug conflicts excluding the current id', async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const findFirst = vi
      .fn()
      .mockResolvedValueOnce({ id: 'other-content' })
      .mockResolvedValueOnce(null);
    const repository = new PrismaUpdateDraftRepository({
      content: { findUnique, findFirst },
      $transaction: vi.fn()
    });

    await expect(repository.findById('missing')).resolves.toBeNull();
    await expect(
      repository.slugExistsExcluding(ContentType.Page, 'about', 'content-1')
    ).resolves.toBe(true);
    expect(findFirst).toHaveBeenCalledWith({
      where: { type: 'PAGE', slug: 'about', id: { not: 'content-1' } },
      select: { id: true }
    });
    await expect(
      repository.slugExistsExcluding(ContentType.Article, 'article', 'content-1')
    ).resolves.toBe(false);
  });

  it('rehydrates page body and SEO metadata from persisted values', async () => {
    const repository = new PrismaUpdateDraftRepository({
      content: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'page-1', type: 'PAGE', title: 'About', slug: 'about', body: '<p>About.</p>',
          seoTitle: null, seoDescription: 'About summary.', authorId: 'author-1',
          status: 'PUBLISHED', publishedAt: savedAt, revision: 4
        }),
        findFirst: vi.fn()
      },
      $transaction: vi.fn()
    });

    const record = await repository.findById('page-1');

    expect(record?.content.type).toBe(ContentType.Page);
    expect(record?.content.body?.value).toBe('<p>About.</p>');
    expect(record?.content.seo).toEqual(
      SeoMetadata.create({ title: '', description: 'About summary.' })
    );
    expect(record?.content.publishedAt).toEqual(savedAt);
  });

  it('claims the expected revision before appending a version and audit event', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const transaction: PrismaUpdateDraftDataSource['$transaction'] = (work) => work({
      content: { updateMany },
      contentVersion: { create: versionCreate },
      auditEvent: { create: auditCreate }
    });
    const repository = new PrismaUpdateDraftRepository({
      content: { findUnique: vi.fn(), findFirst: vi.fn() },
      $transaction: transaction
    });

    await repository.persistUpdate(updateInput());

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'content-1', revision: 1 },
      data: {
        title: 'Revised title', slug: 'revised-title', body: '<p>Safe.</p>',
        seoTitle: null, seoDescription: null, revision: 2
      }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-2',
        contentId: 'content-1',
        editorId: 'editor-1',
        versionNumber: 2,
        snapshot: {
          type: ContentType.Article,
          title: 'Revised title',
          slug: 'revised-title',
          body: '<p>Safe.</p>',
          seo: null,
          status: ContentStatus.Draft
        },
        createdAt: savedAt
      }
    });
    expect(auditCreate).toHaveBeenCalledWith({
      data: {
        id: 'audit-2',
        actorId: 'editor-1',
        actorIp: '127.0.0.1',
        action: 'content.updated',
        targetType: 'content',
        targetId: 'content-1',
        summary: 'Updated article draft',
        createdAt: savedAt
      }
    });
  });

  it('rejects a lost revision race and maps a unique slug race', async () => {
    const stale = new PrismaUpdateDraftRepository({
      content: { findUnique: vi.fn(), findFirst: vi.fn() },
      $transaction: (work) => work({
        content: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
        contentVersion: { create: vi.fn() },
        auditEvent: { create: vi.fn() }
      })
    });
    await expect(stale.persistUpdate(updateInput())).rejects.toBeInstanceOf(
      UpdateDraftRevisionConflictError
    );

    const slugRace = new PrismaUpdateDraftRepository({
      content: { findUnique: vi.fn(), findFirst: vi.fn() },
      $transaction: vi.fn().mockRejectedValue({ code: 'P2002' })
    });
    await expect(slugRace.persistUpdate(updateInput())).rejects.toBeInstanceOf(
      UpdateDraftSlugConflictError
    );
  });

  it('persists nullable body and non-null SEO metadata', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const input = updateInput();
    input.content = Content.rehydrate({
      id: 'content-1',
      type: ContentType.Article,
      title: 'Revised title',
      authorId: 'author-1',
      slug: Slug.create('revised-title'),
      body: null,
      seo: SeoMetadata.create({ title: 'SEO title', description: 'SEO description' }),
      status: ContentStatus.Draft,
      publishedAt: null
    });
    const repository = new PrismaUpdateDraftRepository({
      content: { findUnique: vi.fn(), findFirst: vi.fn() },
      $transaction: (work) =>
        work({
          content: { updateMany },
          contentVersion: { create: versionCreate },
          auditEvent: { create: vi.fn().mockResolvedValue(undefined) }
        })
    });

    await repository.persistUpdate(input);

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'content-1', revision: 1 },
      data: {
        title: 'Revised title',
        slug: 'revised-title',
        body: null,
        seoTitle: 'SEO title',
        seoDescription: 'SEO description',
        revision: 2
      }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-2',
        contentId: 'content-1',
        editorId: 'editor-1',
        versionNumber: 2,
        snapshot: {
          type: ContentType.Article,
          title: 'Revised title',
          slug: 'revised-title',
          body: null,
          seo: { title: 'SEO title', description: 'SEO description' },
          status: ContentStatus.Draft
        },
        createdAt: savedAt
      }
    });
  });
});
