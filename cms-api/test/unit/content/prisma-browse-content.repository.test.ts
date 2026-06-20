import { describe, expect, it, vi } from 'vitest';

import { PrismaBrowseContentRepository } from '../../../src/modules/content/adapters/out/persistence/prisma-browse-content.repository.js';

describe('PrismaBrowseContentRepository', () => {
  it('searches active content and maps persisted enum values', async () => {
    const findMany = vi.fn().mockResolvedValue([{
      id: 'content-1', type: 'ARTICLE', title: 'Roadmap', slug: 'roadmap', status: 'DRAFT',
      authorId: 'author-1', revision: 2, scheduledAt: null, publishedAt: null,
      createdAt: new Date('2026-06-01'), updatedAt: new Date('2026-06-20')
    }]);
    const repository = new PrismaBrowseContentRepository({ content: {
      findMany, count: vi.fn().mockResolvedValue(1), findFirst: vi.fn()
    }, contentVersion: { findMany: vi.fn() } });

    await expect(repository.list({ search: 'road', page: 1, pageSize: 25 }))
      .resolves.toMatchObject({ total: 1, items: [{ type: 'article', status: 'draft' }] });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ deletedAt: null, title: { contains: 'road', mode: 'insensitive' } })
    }));
  });
});
