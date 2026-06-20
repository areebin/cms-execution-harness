import { describe, expect, it, vi } from 'vitest';

import { BrowseContentController } from '../../../src/modules/content/adapters/in/http/browse-content.controller.js';

describe('BrowseContentController', () => {
  it('exposes authenticated list, detail, and version history reads', async () => {
    const browse = {
      list: vi.fn().mockResolvedValue({ items: [], total: 0 }),
      get: vi.fn().mockResolvedValue({ id: 'content-1' }),
      versions: vi.fn().mockResolvedValue([])
    };
    const controller = new BrowseContentController(browse, {
      verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' })
    });

    await controller.list('Bearer token', 'Road', 'draft', 'article', undefined, undefined, undefined, '1', '25');
    await controller.get('content-1', 'Bearer token');
    await controller.versions('content-1', 'Bearer token');

    expect(browse.list).toHaveBeenCalledWith(expect.objectContaining({ actorId: 'editor-1', search: 'Road' }));
    expect(browse.get).toHaveBeenCalledWith('editor-1', 'content-1');
  });
});
