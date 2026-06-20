import { describe, expect, it, vi } from 'vitest';

import { HttpMediaGateway } from '../../../src/features/media/api/media.api.js';

describe('HttpMediaGateway', () => {
  it('uploads directly to object storage before finalizing metadata', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        uploadId: 'upload-1', storageKey: 'uploads/upload-1/photo.png',
        uploadUrl: 'https://storage.test/upload', expiresAt: '2026-06-20T01:15:00.000Z'
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        mediaId: 'media-1', storageKey: 'uploads/upload-1/photo.png', filename: 'photo.png',
        mimeType: 'image/png', sizeBytes: 8, uploadedBy: 'author-1',
        uploadedAt: '2026-06-20T01:00:00.000Z'
      }), { status: 201 }));
    const gateway = new HttpMediaGateway(fetcher);
    const file = new File([new Uint8Array(8)], 'photo.png', { type: 'image/png' });

    await expect(gateway.upload('token', file, { altText: 'Photo', caption: 'Caption' }))
      .resolves.toMatchObject({ mediaId: 'media-1' });
    expect(fetcher).toHaveBeenNthCalledWith(2, 'https://storage.test/upload', {
      method: 'PUT', headers: { 'content-type': 'image/png' }, body: file
    });
  });
});
