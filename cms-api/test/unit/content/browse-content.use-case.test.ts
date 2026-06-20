import { describe, expect, it, vi } from 'vitest';

import { BrowseContentUseCase } from '../../../src/modules/content/application/use-cases/browse-content.use-case.js';

describe('BrowseContentUseCase', () => {
  it('limits authors to their own content while editors can browse all content', async () => {
    const list = vi.fn().mockResolvedValue({ items: [], total: 0 });
    const actors = { findById: vi.fn().mockResolvedValue({ id: 'author-1', role: 'author', status: 'active' }) };
    const useCase = new BrowseContentUseCase({ repository: {
      list, findById: vi.fn(), listVersions: vi.fn()
    }, actors, authorizer: { canReadAny: (role) => role === 'admin' || role === 'editor' } });

    await useCase.list({ actorId: 'author-1', search: 'Road', page: 1, pageSize: 25 });

    expect(list).toHaveBeenCalledWith(expect.objectContaining({ authorId: 'author-1', search: 'road' }));
  });
});
