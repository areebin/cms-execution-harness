import { describe, expect, it, vi } from 'vitest';

import { GenerateMediaVariantsUseCase } from '../../../src/modules/media/application/use-cases/generate-media-variants.use-case.js';

describe('GenerateMediaVariantsUseCase', () => {
  it('stores thumbnail and medium variants and completes the queued job', async () => {
    const jobs = {
      claimNext: vi.fn().mockResolvedValue({
        jobId: 'job-1', mediaId: 'media-1', storageKey: 'uploads/media-1/photo.png', mimeType: 'image/png'
      }),
      complete: vi.fn().mockResolvedValue(undefined),
      fail: vi.fn().mockResolvedValue(undefined)
    };
    const storage = {
      readObject: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
      writeObject: vi.fn().mockResolvedValue(undefined)
    };
    const processor = { generate: vi.fn().mockResolvedValue([
      { name: 'thumbnail', bytes: new Uint8Array([4]), width: 320, height: 180, mimeType: 'image/webp' },
      { name: 'medium', bytes: new Uint8Array([5]), width: 1024, height: 576, mimeType: 'image/webp' }
    ]) };
    const useCase = new GenerateMediaVariantsUseCase({ jobs, storage, processor });

    await expect(useCase.executeNext()).resolves.toBe(true);

    expect(storage.writeObject).toHaveBeenCalledTimes(2);
    expect(jobs.complete).toHaveBeenCalledWith('job-1', {
      thumbnail: { storageKey: 'variants/media-1/thumbnail.webp', width: 320, height: 180 },
      medium: { storageKey: 'variants/media-1/medium.webp', width: 1024, height: 576 }
    });
  });
});
