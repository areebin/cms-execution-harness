import { describe, expect, it } from 'vitest';

import {
  GetPublishedContentBySlugUseCase,
  PublicContentNotFoundError
} from '../../../src/modules/public-api/application/use-cases/get-published-content-by-slug.use-case.js';
import { ListPublishedContentUseCase } from '../../../src/modules/public-api/application/use-cases/list-published-content.use-case.js';
import type {
  Clock,
  PublicContentRecord,
  PublicContentRepository,
  PublicContentVisibilityCriteria
} from '../../../src/modules/public-api/application/ports/out/public-content-repository.port.js';

const now = new Date('2026-06-17T13:00:00.000Z');

class FakeClock implements Clock {
  now(): Date {
    return now;
  }
}

class InMemoryPublicContentRepository implements PublicContentRepository {
  readonly listCriteria: PublicContentVisibilityCriteria[] = [];
  readonly pagination: Array<{ offset: number; limit: number }> = [];
  readonly slugCriteria: PublicContentVisibilityCriteria[] = [];

  constructor(private readonly records: PublicContentRecord[]) {}

  list(
    criteria: PublicContentVisibilityCriteria,
    pagination: { offset: number; limit: number }
  ): Promise<{ records: PublicContentRecord[]; total: number }> {
    this.listCriteria.push(criteria);
    this.pagination.push(pagination);
    const visible = this.records.filter((record) => matchesVisibility(record, criteria));
    return Promise.resolve({
      records: visible.slice(pagination.offset, pagination.offset + pagination.limit),
      total: visible.length
    });
  }

  findBySlug(criteria: PublicContentVisibilityCriteria & { type: 'article' | 'page'; slug: string }): Promise<PublicContentRecord | null> {
    this.slugCriteria.push(criteria);
    return Promise.resolve(
      this.records.find(
        (record) =>
          record.type === criteria.type &&
          record.slug === criteria.slug &&
          matchesVisibility(record, criteria)
      ) ?? null
    );
  }
}

function matchesVisibility(record: PublicContentRecord, criteria: PublicContentVisibilityCriteria): boolean {
  return record.status === criteria.status && record.publishedAt <= criteria.publishedAtLte;
}

function contentRecord(overrides: Partial<PublicContentRecord> = {}): PublicContentRecord {
  return {
    id: 'content-1',
    type: 'article',
    slug: 'published-article',
    title: 'Published Article',
    body: '<p>Public body.</p>',
    seoTitle: 'Published Article',
    seoDescription: 'Public article summary.',
    status: 'published',
    publishedAt: new Date('2026-06-17T12:00:00.000Z'),
    ...overrides
  };
}

function makeUseCases(records: PublicContentRecord[]) {
  const repository = new InMemoryPublicContentRepository(records);
  const clock = new FakeClock();

  return {
    repository,
    list: new ListPublishedContentUseCase({ repository, clock }),
    getBySlug: new GetPublishedContentBySlugUseCase({ repository, clock })
  };
}

describe('public published content use cases', () => {
  it('lists only currently published content and excludes every non-public status', async () => {
    const published = contentRecord();
    const futurePublished = contentRecord({
      id: 'content-future',
      slug: 'future-article',
      publishedAt: new Date('2026-06-17T14:00:00.000Z')
    });
    const { list, repository } = makeUseCases([
      published,
      contentRecord({ id: 'content-draft', slug: 'draft-article', status: 'draft' }),
      contentRecord({ id: 'content-review', slug: 'review-article', status: 'in_review' }),
      contentRecord({ id: 'content-unpublished', slug: 'old-article', status: 'unpublished' }),
      contentRecord({ id: 'content-archived', slug: 'archived-article', status: 'archived' }),
      futurePublished
    ]);

    const result = await list.execute({ type: 'article', page: 1, pageSize: 25 });

    expect(result).toEqual({
      data: [{
        id: 'content-1',
        type: 'article',
        slug: 'published-article',
        title: 'Published Article',
        body: '<p>Public body.</p>',
        seo: { title: 'Published Article', description: 'Public article summary.' },
        publishedAt: new Date('2026-06-17T12:00:00.000Z')
      }],
      pagination: { page: 1, pageSize: 25, total: 1, totalPages: 1 }
    });
    expect(repository.listCriteria).toEqual([
      {
        type: 'article',
        status: 'published',
        publishedAtLte: now
      }
    ]);
    expect(repository.pagination).toEqual([{ offset: 0, limit: 25 }]);
  });

  it('returns not found for draft and future scheduled slug lookups', async () => {
    const { getBySlug } = makeUseCases([
      contentRecord({ slug: 'draft-article', status: 'draft' }),
      contentRecord({ slug: 'future-article', publishedAt: new Date('2026-06-17T14:00:00.000Z') })
    ]);

    await expect(getBySlug.execute({ type: 'article', slug: 'draft-article' })).rejects.toBeInstanceOf(PublicContentNotFoundError);
    await expect(getBySlug.execute({ type: 'article', slug: 'future-article' })).rejects.toBeInstanceOf(PublicContentNotFoundError);
  });

  it('returns a public DTO for a currently published slug without internal fields', async () => {
    const { getBySlug, repository } = makeUseCases([contentRecord()]);

    const result = await getBySlug.execute({ type: 'article', slug: 'published-article' });

    expect(result).toEqual({
      id: 'content-1',
      type: 'article',
      slug: 'published-article',
      title: 'Published Article',
      body: '<p>Public body.</p>',
      seo: { title: 'Published Article', description: 'Public article summary.' },
      publishedAt: new Date('2026-06-17T12:00:00.000Z')
    });
    expect(result).not.toHaveProperty('status');
    expect(result).not.toHaveProperty('authorId');
    expect(repository.slugCriteria).toEqual([
      {
        type: 'article',
        slug: 'published-article',
        status: 'published',
        publishedAtLte: now
      }
    ]);
  });
});
