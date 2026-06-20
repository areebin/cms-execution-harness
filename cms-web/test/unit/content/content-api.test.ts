import { describe, expect, it, vi } from 'vitest';
import { firstValueFrom } from 'rxjs';

import { HttpDraftCreationGateway } from '../../../src/features/content/api/content.api.js';

describe('HttpDraftCreationGateway', () => {
  it('lists persisted content and loads an existing item', async () => {
    const summary = {
      id: 'content-1', type: 'article', title: 'Roadmap', slug: 'roadmap', status: 'draft',
      authorId: 'author-1', revision: 2, scheduledAt: null, publishedAt: null,
      createdAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-06-20T00:00:00.000Z'
    };
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [summary], total: 1 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        ...summary, body: '<p>Plan</p>', seoTitle: 'Roadmap', seoDescription: 'The plan',
        featuredImageId: null, socialImageId: null
      }), { status: 200 }));
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(gateway.listContent('token', { search: 'road' })).resolves.toMatchObject({ total: 1 });
    await expect(gateway.getContent('token', 'content-1')).resolves.toMatchObject({ body: '<p>Plan</p>' });
  });

  it('creates an authenticated content draft', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'content-1',
          type: 'article',
          title: 'First Article',
          slug: 'first-article',
          status: 'draft',
          authorId: 'author-1',
          revision: 1
        }),
        { status: 201, headers: { 'content-type': 'application/json' } }
      )
    );
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(
      gateway.createDraft('signed-access-token', { type: 'article', title: 'First Article' })
    ).resolves.toMatchObject({ id: 'content-1', slug: 'first-article', status: 'draft' });
    expect(fetcher).toHaveBeenCalledWith('/api/admin/content', {
      method: 'POST',
      headers: {
        authorization: 'Bearer signed-access-token',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ type: 'article', title: 'First Article' })
    });
  });

  it('rejects failed and malformed create responses', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 'content-1' }), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 201 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'page-1',
            type: 'page',
            title: 'About',
            slug: 'about',
            status: 'draft',
            authorId: 'author-1',
            revision: 1
          }),
          { status: 201 }
        )
      );
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(
      gateway.createDraft('signed-access-token', { type: 'page', title: 'About' })
    ).rejects.toThrow('Unable to create content');
    await expect(
      gateway.createDraft('signed-access-token', { type: 'article', title: 'First Article' })
    ).rejects.toThrow('Content response is invalid');
    await expect(
      gateway.createDraft('signed-access-token', { type: 'article', title: 'Null response' })
    ).rejects.toThrow('Content response is invalid');
    await expect(
      gateway.createDraft('signed-access-token', { type: 'page', title: 'About' })
    ).resolves.toMatchObject({ id: 'page-1', type: 'page' });
  });

  it('updates a draft through the authenticated revision-controlled endpoint', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'content-1',
          revision: 2,
          savedAt: '2026-06-19T02:00:00.000Z'
        }),
        { status: 200 }
      )
    );
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(
      firstValueFrom(
        gateway.updateDraft('signed-access-token', {
          contentId: 'content-1',
          revision: 1,
          title: 'Revised title',
          slug: 'revised-title',
          body: '<p>Safe.</p>',
          seoTitle: 'Search title',
          seoDescription: 'Search description.',
          isDirty: true,
          isValid: true
        })
      )
    ).resolves.toEqual({ revision: 2, savedAt: new Date('2026-06-19T02:00:00.000Z') });
    expect(fetcher).toHaveBeenCalledWith('/api/admin/content/content-1', {
      method: 'PATCH',
      headers: {
        authorization: 'Bearer signed-access-token',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        revision: 1,
        title: 'Revised title',
        slug: 'revised-title',
        body: '<p>Safe.</p>',
        seoTitle: 'Search title',
        seoDescription: 'Search description.'
      })
    });
  });

  it('rejects failed and malformed update responses', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ revision: 'two' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }));
    const gateway = new HttpDraftCreationGateway(fetcher);
    const snapshot = {
      contentId: 'content-1', revision: 1, title: 'Title', slug: 'title', body: '',
      seoTitle: 'Title', seoDescription: '',
      isDirty: true, isValid: true
    };

    await expect(firstValueFrom(gateway.updateDraft('token', snapshot))).rejects.toThrow(
      'Unable to save content'
    );
    await expect(firstValueFrom(gateway.updateDraft('token', snapshot))).rejects.toThrow(
      'Content save response is invalid'
    );
    await expect(firstValueFrom(gateway.updateDraft('token', snapshot))).rejects.toThrow(
      'Content save response is invalid'
    );
  });

  it('submits the current persisted revision for review', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'content-1',
          status: 'in_review',
          revision: 3,
          submittedAt: '2026-06-19T03:00:00.000Z'
        }),
        { status: 200 }
      )
    );
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(
      gateway.submitContent('signed-access-token', 'content-1', 2)
    ).resolves.toEqual({
      status: 'in_review',
      revision: 3,
      submittedAt: new Date('2026-06-19T03:00:00.000Z')
    });
    expect(fetcher).toHaveBeenCalledWith('/api/admin/content/content-1/submit', {
      method: 'POST',
      headers: {
        authorization: 'Bearer signed-access-token',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ revision: 2 })
    });
  });

  it('rejects failed and malformed submission responses', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'draft' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: 'different-content', status: 'in_review', revision: 3,
        submittedAt: '2026-06-19T03:00:00.000Z'
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: 'content-1', status: 'in_review', revision: 2,
        submittedAt: 'not-a-date'
      }), { status: 200 }));
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(gateway.submitContent('token', 'content-1', 2)).rejects.toThrow(
      'Unable to submit content'
    );
    await expect(gateway.submitContent('token', 'content-1', 2)).rejects.toThrow(
      'Content submission response is invalid'
    );
    await expect(gateway.submitContent('token', 'content-1', 2)).rejects.toThrow(
      'Content submission response is invalid'
    );
    await expect(gateway.submitContent('token', 'content-1', 2)).rejects.toThrow(
      'Content submission response is invalid'
    );
    await expect(gateway.submitContent('token', 'content-1', 2)).rejects.toThrow(
      'Content submission response is invalid'
    );
  });

  it('publishes reviewed content through the authenticated endpoint', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 'content-1', status: 'published', revision: 4,
      publishedAt: '2026-06-19T04:00:00.000Z'
    }), { status: 200 }));
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(gateway.publishContent('signed-access-token', 'content-1')).resolves.toEqual({
      status: 'published', revision: 4,
      publishedAt: new Date('2026-06-19T04:00:00.000Z')
    });
    expect(fetcher).toHaveBeenCalledWith('/api/admin/content/content-1/publish', {
      method: 'POST',
      headers: { authorization: 'Bearer signed-access-token' }
    });
  });

  it('rejects failed and malformed publication responses', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'in_review' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }));
    const gateway = new HttpDraftCreationGateway(fetcher);

    await expect(gateway.publishContent('token', 'content-1')).rejects.toThrow(
      'Unable to publish content'
    );
    await expect(gateway.publishContent('token', 'content-1')).rejects.toThrow(
      'Content publication response is invalid'
    );
    await expect(gateway.publishContent('token', 'content-1')).rejects.toThrow(
      'Content publication response is invalid'
    );
  });
});
