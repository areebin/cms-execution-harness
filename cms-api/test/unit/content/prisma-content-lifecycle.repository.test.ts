import { describe, expect, it, vi } from 'vitest';

import { PrismaContentLifecycleRepository } from '../../../src/modules/content/adapters/out/persistence/prisma-content-lifecycle.repository.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentType } from '../../../src/modules/content/domain/content-types.js';

describe('PrismaContentLifecycleRepository', () => {
  it('persists lifecycle state, schedule, version, and audit atomically', async () => {
    const content = Content.createDraft({ id: 'content-1', type: ContentType.Page, title: 'Page', authorId: 'author-1' });
    content.submitForReview();
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const repository = new PrismaContentLifecycleRepository(
      { findById: vi.fn() },
      { $transaction: (work) => work({
        content: { updateMany }, contentVersion: { create: vi.fn() }, auditEvent: { create: vi.fn() }
      }) }
    );
    const scheduledAt = new Date('2026-06-21T00:00:00.000Z');

    await repository.persist({
      content, action: 'schedule', scheduledAt, expectedRevision: 2, nextRevision: 3,
      version: { id: 'version-1', editorId: 'editor-1', versionNumber: 3, createdAt: new Date() },
      audit: { id: 'audit-1', actorId: 'editor-1', actorIp: '127.0.0.1', action: 'content.scheduled',
        targetType: 'content', targetId: 'content-1', summary: 'scheduled', occurredAt: new Date() }
    });

    expect(updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'content-1', revision: 2 }, data: expect.objectContaining({ scheduledAt, revision: 3 })
    }));
  });
});
