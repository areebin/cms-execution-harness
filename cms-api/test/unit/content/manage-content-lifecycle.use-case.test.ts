import { describe, expect, it, vi } from 'vitest';

import { ManageContentLifecycleUseCase } from '../../../src/modules/content/application/use-cases/manage-content-lifecycle.use-case.js';
import { Content } from '../../../src/modules/content/domain/content.js';
import { ContentType } from '../../../src/modules/content/domain/content-types.js';
import { RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';

function reviewed() {
  const content = Content.createDraft({
    id: 'content-1', type: ContentType.Article, title: 'Ready', authorId: 'author-1',
    body: RichTextBody.create('<p>Ready.</p>'),
    seo: SeoMetadata.create({ title: 'Ready', description: 'Ready content.' })
  });
  content.submitForReview();
  return content;
}

describe('ManageContentLifecycleUseCase', () => {
  it('schedules reviewed content and writes versioned audit persistence', async () => {
    const persist = vi.fn().mockResolvedValue(undefined);
    const useCase = new ManageContentLifecycleUseCase({
      repository: { findById: vi.fn().mockResolvedValue({ content: reviewed(), revision: 2 }), persist },
      actors: { findById: vi.fn().mockResolvedValue({ id: 'editor-1', role: 'editor', status: 'active' }) },
      authorizer: { canManageLifecycle: () => true },
      ids: { nextId: vi.fn().mockReturnValueOnce('version-1').mockReturnValueOnce('audit-1') },
      clock: { now: () => new Date('2026-06-20T00:00:00.000Z') }
    });

    await useCase.execute({
      actorId: 'editor-1', actorIp: '127.0.0.1', contentId: 'content-1',
      action: 'schedule', scheduledAt: new Date('2026-06-21T00:00:00.000Z')
    });

    expect(persist).toHaveBeenCalledWith(expect.objectContaining({
      action: 'schedule', expectedRevision: 2, nextRevision: 3,
      scheduledAt: new Date('2026-06-21T00:00:00.000Z')
    }));
  });
});
