import { describe, expect, it, vi } from 'vitest';

import { GetPublicMediaUseCase } from '../../../src/modules/media/application/use-cases/get-public-media.use-case.js';

describe('GetPublicMediaUseCase', () => {
  it('returns signed original and responsive variant URLs', async () => {
    const findById = vi.fn().mockResolvedValue({
      id: 'media-1', storageKey: 'uploads/media-1/photo.png', filename: 'photo.png',
      mimeType: 'image/png', sizeBytes: 10, width: 1600, height: 900, altText: 'Photo',
      caption: '', uploadedBy: 'author-1', uploadedAt: new Date('2026-06-20T00:00:00.000Z'),
      variants: { thumbnail: { storageKey: 'variants/media-1/thumbnail.webp', width: 320, height: 180 } }
    });
    const sign = vi.fn().mockImplementation((key: string) => Promise.resolve(`https://media.test/${key}`));
    const useCase = new GetPublicMediaUseCase({ repository: { findById }, signer: { sign } });

    await expect(useCase.execute({ mediaId: 'media-1' })).resolves.toMatchObject({
      id: 'media-1',
      url: 'https://media.test/uploads/media-1/photo.png',
      variants: { thumbnail: { url: 'https://media.test/variants/media-1/thumbnail.webp' } }
    });
  });
});
