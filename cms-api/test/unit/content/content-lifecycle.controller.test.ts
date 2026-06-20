import { describe, expect, it, vi } from 'vitest';

import { ContentLifecycleController } from '../../../src/modules/content/adapters/in/http/content-lifecycle.controller.js';

describe('ContentLifecycleController', () => {
  it('passes schedule and delete commands for the verified actor', async () => {
    const execute = vi.fn().mockResolvedValue({ id: 'content-1' });
    const controller = new ContentLifecycleController({ execute }, {
      verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' })
    });

    await controller.schedule('content-1', 'Bearer token', '127.0.0.1', {
      scheduledAt: '2026-06-21T00:00:00.000Z'
    });
    await controller.delete('content-1', 'Bearer token', '127.0.0.1');

    expect(execute).toHaveBeenNthCalledWith(1, expect.objectContaining({ action: 'schedule' }));
    expect(execute).toHaveBeenNthCalledWith(2, expect.objectContaining({ action: 'delete' }));
  });
});
