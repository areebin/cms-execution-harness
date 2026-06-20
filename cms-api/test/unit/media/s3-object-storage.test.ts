import { describe, expect, it, vi } from 'vitest';

import { S3ObjectStorage } from '../../../src/modules/media/adapters/out/storage/s3-object-storage.js';

const expiresAt = new Date('2026-06-20T01:15:00.000Z');

describe('S3ObjectStorage', () => {
  it('creates a constrained presigned PUT for MinIO/S3', async () => {
    const send = vi.fn();
    const presign = vi.fn().mockResolvedValue('https://storage.test/upload');
    const storage = new S3ObjectStorage({ send }, 'cms-media', presign, () => new Date('2026-06-20T01:00:00.000Z'));

    await expect(storage.createPresignedUpload({
      storageKey: 'uploads/upload-1/header.png', mimeType: 'image/png', sizeBytes: 1024, expiresAt
    })).resolves.toEqual({ uploadUrl: 'https://storage.test/upload' });
    expect(presign).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ input: expect.objectContaining({
        Bucket: 'cms-media', Key: 'uploads/upload-1/header.png', ContentType: 'image/png', ContentLength: 1024
      }) }),
      { expiresIn: 900 }
    );
  });

  it('creates a short-lived signed download URL', async () => {
    const presign = vi.fn().mockResolvedValue('https://storage.test/read');
    const storage = new S3ObjectStorage({ send: vi.fn() }, 'cms-media', presign, () => new Date());

    await expect(storage.sign('uploads/photo.png')).resolves.toBe('https://storage.test/read');
    expect(presign).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      input: { Bucket: 'cms-media', Key: 'uploads/photo.png' }
    }), { expiresIn: 300 });
  });

  it('reads object metadata and a bounded byte prefix', async () => {
    const send = vi.fn()
      .mockResolvedValueOnce({ ContentType: 'image/png', ContentLength: 1024 })
      .mockResolvedValueOnce({ Body: { transformToByteArray: () => Promise.resolve(Uint8Array.from([1, 2, 3])) } });
    const storage = new S3ObjectStorage({ send }, 'cms-media', vi.fn(), () => new Date());

    await expect(storage.headObject('uploads/header.png')).resolves.toEqual({
      storageKey: 'uploads/header.png', mimeType: 'image/png', sizeBytes: 1024
    });
    await expect(storage.readObjectPrefix('uploads/header.png', 512)).resolves.toEqual(
      Uint8Array.from([1, 2, 3])
    );
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({
      input: expect.objectContaining({ Range: 'bytes=0-511' })
    }));
  });

  it('reads originals and writes generated variants through the S3 API', async () => {
    const bytes = Uint8Array.from([1, 2, 3]);
    const send = vi.fn()
      .mockResolvedValueOnce({ Body: { transformToByteArray: () => Promise.resolve(bytes) } })
      .mockResolvedValueOnce({});
    const storage = new S3ObjectStorage({ send }, 'cms-media', vi.fn(), () => new Date());

    await expect(storage.readObject('uploads/photo.png')).resolves.toEqual(bytes);
    await storage.writeObject('variants/media-1/thumbnail.webp', bytes, 'image/webp');

    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ input: expect.objectContaining({
      Bucket: 'cms-media', Key: 'variants/media-1/thumbnail.webp', ContentType: 'image/webp', Body: bytes
    }) }));
  });
});
