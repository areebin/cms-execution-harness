import { describe, expect, it, vi } from 'vitest';

import { PrismaMediaRepository } from '../../../src/modules/media/adapters/out/persistence/prisma-media.repository.js';
import type { FinalizeMediaPersistenceInput, PendingMediaUpload } from '../../../src/modules/media/application/ports/out/media-upload-dependencies.port.js';
import { MediaItem } from '../../../src/modules/media/domain/media-item.js';

const now = new Date('2026-06-20T01:00:00.000Z');
const pending: PendingMediaUpload = {
  uploadId: 'upload-1', storageKey: 'uploads/upload-1/header.png', filename: 'header.png',
  mimeType: 'image/png', sizeBytes: 1024, uploadedBy: 'editor-1',
  expiresAt: new Date('2026-06-20T01:15:00.000Z')
};

function finalized(): FinalizeMediaPersistenceInput {
  const media = MediaItem.finalize({
    id: 'media-1', storageKey: pending.storageKey, filename: pending.filename,
    mimeType: pending.mimeType, sizeBytes: pending.sizeBytes, uploadedBy: pending.uploadedBy,
    uploadedAt: now, altText: 'Header', caption: 'Hero'
  });
  return {
    uploadId: pending.uploadId,
    media,
    audit: {
      id: 'audit-1', actorId: 'editor-1', actorIp: '127.0.0.1', action: 'media.uploaded',
      targetType: 'media', targetId: 'media-1', summary: 'Uploaded media: header.png', occurredAt: now
    }
  };
}

describe('PrismaMediaRepository', () => {
  it('stores and rehydrates pending direct uploads', async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    const findUnique = vi.fn().mockResolvedValue({ ...pending });
    const repository = new PrismaMediaRepository({
      pendingMediaUpload: { create, findUnique },
      media: { findMany: vi.fn(), count: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
      content: { count: vi.fn() }, contentMediaRef: { count: vi.fn() },
      $transaction: vi.fn()
    });

    await repository.savePendingUpload(pending);
    await expect(repository.findPendingUpload('upload-1')).resolves.toEqual(pending);
    expect(create).toHaveBeenCalledWith({ data: pending });
    expect(findUnique).toHaveBeenCalledWith({ where: { uploadId: 'upload-1' } });
  });

  it('claims the pending upload and atomically creates media metadata and audit history', async () => {
    const deleteMany = vi.fn().mockResolvedValue({ count: 1 });
    const mediaCreate = vi.fn().mockResolvedValue(undefined);
    const auditCreate = vi.fn().mockResolvedValue(undefined);
    const repository = new PrismaMediaRepository({
      pendingMediaUpload: { create: vi.fn(), findUnique: vi.fn() },
      media: { findMany: vi.fn(), count: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
      content: { count: vi.fn() }, contentMediaRef: { count: vi.fn() },
      $transaction: (work) => work({
        pendingMediaUpload: { deleteMany }, media: { create: mediaCreate, updateMany: vi.fn() },
        auditEvent: { create: auditCreate }, mediaVariantJob: { create: vi.fn() }
      })
    });

    await repository.finalizeMedia(finalized());

    expect(deleteMany).toHaveBeenCalledWith({
      where: { uploadId: 'upload-1', storageKey: pending.storageKey }
    });
    expect(mediaCreate).toHaveBeenCalledWith({ data: {
      id: 'media-1', storageKey: pending.storageKey, filename: 'header.png', mimeType: 'image/png',
      sizeBytes: 1024n, uploadedBy: 'editor-1', uploadedAt: now,
      altText: 'Header', caption: 'Hero', variants: {}
    } });
    expect(auditCreate).toHaveBeenCalledTimes(1);
  });

  it('lists active media and counts all structured content references', async () => {
    const findMany = vi.fn().mockResolvedValue([{
      id: 'media-1', storageKey: pending.storageKey, filename: pending.filename,
      mimeType: pending.mimeType, sizeBytes: 1024n, width: null, height: null,
      altText: 'Header', caption: '', uploadedBy: 'editor-1', uploadedAt: now, variants: {}
    }]);
    const count = vi.fn().mockResolvedValue(1);
    const contentCount = vi.fn().mockResolvedValue(2);
    const refCount = vi.fn().mockResolvedValue(3);
    const repository = new PrismaMediaRepository({
      pendingMediaUpload: { create: vi.fn(), findUnique: vi.fn() },
      media: { findMany, count, findFirst: vi.fn(), update: vi.fn() },
      content: { count: contentCount },
      contentMediaRef: { count: refCount },
      $transaction: vi.fn()
    });

    await expect(repository.list({ search: 'head', page: 1, pageSize: 24 }))
      .resolves.toMatchObject({ total: 1, items: [{ id: 'media-1', sizeBytes: 1024 }] });
    await expect(repository.countContentReferences('media-1')).resolves.toBe(5);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ deletedAt: null, filename: { contains: 'head', mode: 'insensitive' } })
    }));
  });
});
