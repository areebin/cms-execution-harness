import { describe, expect, it, vi } from 'vitest';

import { PrismaMediaVariantJobRepository } from '../../../src/modules/media/adapters/out/persistence/prisma-media-variant-job.repository.js';

describe('PrismaMediaVariantJobRepository', () => {
  it('claims pending image work and atomically stores completed variants', async () => {
    const pending = {
      id: 'job-1', mediaId: 'media-1', status: 'PENDING',
      media: { storageKey: 'uploads/media-1/photo.png', mimeType: 'image/png' }
    };
    const findFirst = vi.fn().mockResolvedValue(pending);
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const jobUpdate = vi.fn().mockResolvedValue({ mediaId: 'media-1' });
    const mediaUpdate = vi.fn().mockResolvedValue(undefined);
    const repository = new PrismaMediaVariantJobRepository({
      mediaVariantJob: { findFirst, updateMany, update: jobUpdate },
      $transaction: (work) => work({
        media: { update: mediaUpdate }, mediaVariantJob: { update: jobUpdate }
      })
    });

    await expect(repository.claimNext()).resolves.toMatchObject({ jobId: 'job-1', mediaId: 'media-1' });
    await repository.complete('job-1', {
      thumbnail: { storageKey: 'variants/media-1/thumbnail.webp', width: 320, height: 180 }
    });

    expect(updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'job-1', status: 'PENDING' } }));
    expect(mediaUpdate).toHaveBeenCalledWith(expect.objectContaining({ data: { variants: expect.anything() } }));
  });
});
