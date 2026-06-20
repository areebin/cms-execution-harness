// @ts-nocheck
import { describe, expect, it, vi } from 'vitest';

import { PrismaSubmitContentPersistence } from '../../../src/modules/content/adapters/out/persistence/prisma-submit-content.persistence.js';
import type { PersistContentSubmissionInput } from '../../../src/modules/content/application/ports/out/submit-content-dependencies.port.js';
import { SubmitContentRevisionConflictError } from '../../../src/modules/content/application/use-cases/submit-content.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { Slug } from '../../../src/modules/content/domain/slug.js';

const submittedAt = new Date('2026-06-19T03:00:00.000Z');

function submissionInput(): PersistContentSubmissionInput {
  const content = Content.rehydrate({
    id: 'content-1',
    type: ContentType.Article,
    title: 'Ready for review',
    authorId: 'author-1',
    slug: Slug.create('ready-for-review'),
    body: null,
    seo: null,
    status: ContentStatus.Draft,
    publishedAt: null
  });
  content.submitForReview();
  return {
    content,
    expectedRevision: 2,
    nextRevision: 3,
    version: { id: 'version-3', editorId: 'author-1', versionNumber: 3, createdAt: submittedAt },
    audit: {
      id: 'audit-3', actorId: 'author-1', actorIp: '127.0.0.1', action: 'content.submitted',
      targetType: 'content', targetId: 'content-1', summary: 'Submitted article for review', occurredAt: submittedAt
    }
  };
}

describe('PrismaSubmitContentPersistence', () => {
  it('delegates reads to the persisted content reader', async () => {
    const record = { content: submissionInput().content, revision: 2 };
    const findById = vi.fn().mockResolvedValue(record);
    const persistence = new PrismaSubmitContentPersistence({ findById }, { $transaction: vi.fn() });

    await expect(persistence.findById('content-1')).resolves.toBe(record);
    expect(findById).toHaveBeenCalledWith('content-1');
  });

  it('claims the revision and appends the state version and audit event', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const versionCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const persistence = new PrismaSubmitContentPersistence(
      { findById: vi.fn() },
      {
        $transaction: (work) => work({
          content: { updateMany },
          contentVersion: { create: versionCreate },
          auditEvent: { create: auditCreate }
        })
      }
    );

    await persistence.persistSubmission(submissionInput());

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'content-1', revision: 2 },
      data: { status: 'IN_REVIEW', revision: 3 }
    });
    expect(versionCreate).toHaveBeenCalledWith({
      data: {
        id: 'version-3', contentId: 'content-1', editorId: 'author-1', versionNumber: 3,
        snapshot: {
          type: ContentType.Article, title: 'Ready for review', slug: 'ready-for-review',
          body: null, seo: null, status: ContentStatus.InReview
        },
        createdAt: submittedAt
      }
    });
    expect(auditCreate).toHaveBeenCalledWith({
      data: {
        id: 'audit-3', actorId: 'author-1', actorIp: '127.0.0.1', action: 'content.submitted',
        targetType: 'content', targetId: 'content-1', summary: 'Submitted article for review', createdAt: submittedAt
      }
    });
  });

  it('rejects a lost revision race before appending history', async () => {
    const versionCreate = vi.fn();
    const persistence = new PrismaSubmitContentPersistence(
      { findById: vi.fn() },
      {
        $transaction: (work) => work({
          content: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
          contentVersion: { create: versionCreate },
          auditEvent: { create: vi.fn() }
        })
      }
    );

    await expect(persistence.persistSubmission(submissionInput())).rejects.toBeInstanceOf(
      SubmitContentRevisionConflictError
    );
    expect(versionCreate).not.toHaveBeenCalled();
  });
});
