import { describe, expect, it, vi } from 'vitest';

import {
  DeleteMediaUseCase,
  ListMediaUseCase,
  MediaReferencedError,
  UpdateMediaMetadataUseCase
} from '../../../src/modules/media/application/use-cases/manage-media.use-cases.js';
import type {
  MediaManagementRepository,
  StoredMedia
} from '../../../src/modules/media/application/ports/out/media-management-dependencies.port.js';

const item: StoredMedia = {
  id: 'media-1',
  storageKey: 'uploads/media-1/photo.png',
  filename: 'photo.png',
  mimeType: 'image/png',
  sizeBytes: 42,
  altText: '',
  caption: '',
  uploadedBy: 'author-1',
  uploadedAt: new Date('2026-06-20T00:00:00.000Z'),
  variants: {}
};

function repository(overrides: Partial<MediaManagementRepository> = {}): MediaManagementRepository {
  return {
    list: vi.fn().mockResolvedValue({ items: [item], total: 1 }),
    findById: vi.fn().mockResolvedValue(item),
    updateMetadata: vi.fn().mockResolvedValue({ ...item, altText: 'A photo' }),
    countContentReferences: vi.fn().mockResolvedValue(0),
    delete: vi.fn().mockResolvedValue(undefined),
    ...overrides
  };
}

const actors = { findById: vi.fn().mockResolvedValue({ id: 'author-1', role: 'author', status: 'active' }) };
const authorizer = {
  canManageMedia: ({ role, actorId, uploadedBy }: { role: string; actorId: string; uploadedBy: string }) =>
    role === 'admin' || role === 'editor' || actorId === uploadedBy,
  canForceDeleteMedia: (role: string) => role === 'admin'
};

describe('media management use cases', () => {
  it('lists media using normalized search and pagination', async () => {
    const media = repository();
    const useCase = new ListMediaUseCase({ repository: media, actors });

    const result = await useCase.execute({
      actorId: 'author-1', search: ' Photo ', uploadedBy: 'author-1', page: 2, pageSize: 10
    });

    expect(media.list).toHaveBeenCalledWith({
      search: 'photo',
      uploadedBy: 'author-1',
      page: 2,
      pageSize: 10
    });
    expect(result.total).toBe(1);
  });

  it('updates editable metadata for an owned media item', async () => {
    const media = repository();
    const useCase = new UpdateMediaMetadataUseCase({ repository: media, actors, authorizer });

    await useCase.execute({ actorId: 'author-1', mediaId: item.id, altText: ' A photo ', caption: ' Caption ' });

    expect(media.updateMetadata).toHaveBeenCalledWith(item.id, {
      altText: 'A photo',
      caption: 'Caption'
    });
  });

  it('blocks referenced deletion unless an admin explicitly forces it', async () => {
    const media = repository({ countContentReferences: vi.fn().mockResolvedValue(1) });
    const useCase = new DeleteMediaUseCase({
      repository: media,
      actors,
      authorizer,
      ids: { nextId: () => 'audit-1' },
      clock: { now: () => new Date('2026-06-20T01:00:00.000Z') }
    });

    await expect(useCase.execute({
      actorId: 'author-1', actorIp: '127.0.0.1', mediaId: item.id, force: false
    })).rejects.toBeInstanceOf(MediaReferencedError);
    expect(media.delete).not.toHaveBeenCalled();
  });
});
