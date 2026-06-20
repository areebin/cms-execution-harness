import { describe, expect, it, vi } from 'vitest';

import { PrismaPublicContentRepository } from '../../../src/modules/public-api/adapters/out/persistence/prisma-public-content.repository.js';

const now = new Date('2026-06-19T06:00:00.000Z');
const persisted = {
  id: 'content-1', type: 'ARTICLE' as const, slug: 'published-article',
  title: 'Published Article', body: '<p>Public body.</p>', seoTitle: 'Search title',
  seoDescription: 'Search description.', status: 'PUBLISHED' as const,
  publishedAt: new Date('2026-06-19T05:00:00.000Z')
};

describe('PrismaPublicContentRepository', () => {
  it('enforces published visibility in list/count predicates and paginates server-side', async () => {
    const findMany = vi.fn().mockResolvedValue([persisted]);
    const count = vi.fn().mockResolvedValue(1);
    const repository = new PrismaPublicContentRepository({ content: { findMany, count, findFirst: vi.fn() } });

    await expect(repository.list(
      { type: 'article', status: 'published', publishedAtLte: now },
      { offset: 25, limit: 25 }
    )).resolves.toMatchObject({ total: 1, records: [{ id: 'content-1', type: 'article' }] });

    const where = {
      type: 'ARTICLE', status: 'PUBLISHED', publishedAt: { lte: now }, deletedAt: null,
      body: { not: null }, seoDescription: { not: null }
    };
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where, skip: 25, take: 25, orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }]
    }));
    expect(count).toHaveBeenCalledWith({ where });
  });

  it('uses the same visibility predicate for slug lookup and maps pages', async () => {
    const findFirst = vi.fn().mockResolvedValue({ ...persisted, type: 'PAGE' });
    const repository = new PrismaPublicContentRepository({
      content: { findMany: vi.fn(), count: vi.fn(), findFirst }
    });

    await expect(repository.findBySlug({
      type: 'page', slug: 'about', status: 'published', publishedAtLte: now
    })).resolves.toMatchObject({ type: 'page', slug: 'published-article' });
    expect(findFirst).toHaveBeenCalledWith({
      where: {
        type: 'PAGE', slug: 'about', status: 'PUBLISHED', publishedAt: { lte: now },
        deletedAt: null, body: { not: null }, seoDescription: { not: null }
      },
      select: {
        id: true, type: true, slug: true, title: true, body: true, seoTitle: true,
        seoDescription: true, status: true, publishedAt: true
      }
    });
  });

  it('supports an all-type list and defaults a missing SEO title to the content title', async () => {
    const findMany = vi.fn().mockResolvedValue([{ ...persisted, seoTitle: null }]);
    const repository = new PrismaPublicContentRepository({
      content: { findMany, count: vi.fn().mockResolvedValue(1), findFirst: vi.fn() }
    });

    await expect(repository.list(
      { status: 'published', publishedAtLte: now },
      { offset: 0, limit: 25 }
    )).resolves.toMatchObject({ records: [{ seoTitle: 'Published Article' }] });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        status: 'PUBLISHED', publishedAt: { lte: now }, deletedAt: null,
        body: { not: null }, seoDescription: { not: null }
      }
    }));
  });

  it.each([
    { override: { status: 'DRAFT' as const }, label: 'status' },
    { override: { body: null }, label: 'body' },
    { override: { seoDescription: null }, label: 'seo description' },
    { override: { publishedAt: null }, label: 'published timestamp' }
  ])('rejects a persisted public record violating its $label invariant', async ({ override }) => {
    const repository = new PrismaPublicContentRepository({
      content: {
        findMany: vi.fn(), count: vi.fn(),
        findFirst: vi.fn().mockResolvedValue({ ...persisted, ...override })
      }
    });

    await expect(repository.findBySlug({
      type: 'article', slug: 'published-article', status: 'published', publishedAtLte: now
    })).rejects.toThrow('Persisted public content violates publication invariants');
  });
});
