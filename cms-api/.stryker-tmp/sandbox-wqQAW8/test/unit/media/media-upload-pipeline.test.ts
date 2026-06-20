// @ts-nocheck
import { describe, expect, it } from 'vitest';

import type { MediaItem } from '../../../src/modules/media/domain/media-item.js';
import {
  FinalizeMediaUseCase,
  PendingUploadNotFoundError,
  UploadedObjectMismatchError,
  UploadedObjectNotFoundError
} from '../../../src/modules/media/application/use-cases/finalize-media.use-case.js';
import {
  MediaFileTooLargeError,
  MediaMetadataValidationError,
  PresignUploadUseCase,
  UnsupportedMediaTypeError
} from '../../../src/modules/media/application/use-cases/presign-upload.use-case.js';
import type {
  Clock,
  IdGenerator,
  MediaRepository,
  ObjectStorage,
  PendingMediaUpload,
  PresignedUpload,
  PresignUploadRequest,
  StoredObjectMetadata
} from '../../../src/modules/media/application/ports/out/media-upload-dependencies.port.js';

const now = new Date('2026-06-17T12:30:00.000Z');
const twentyMegabytes = 20 * 1024 * 1024;

class FakeClock implements Clock {
  now(): Date {
    return now;
  }
}

class SequenceIdGenerator implements IdGenerator {
  constructor(private readonly ids: string[]) {}

  nextId(): string {
    const next = this.ids.shift();
    if (!next) {
      throw new Error('No fake id configured');
    }
    return next;
  }
}

class FakeObjectStorage implements ObjectStorage {
  readonly presignRequests: PresignUploadRequest[] = [];
  readonly uploadedObjects = new Map<string, StoredObjectMetadata>();

  createPresignedUpload(request: PresignUploadRequest): Promise<PresignedUpload> {
    this.presignRequests.push(request);
    return Promise.resolve({
      uploadUrl: `https://storage.local/${request.storageKey}`
    });
  }

  headObject(storageKey: string): Promise<StoredObjectMetadata | null> {
    return Promise.resolve(this.uploadedObjects.get(storageKey) ?? null);
  }
}

class InMemoryMediaRepository implements MediaRepository {
  readonly pendingUploads = new Map<string, PendingMediaUpload>();
  readonly savedItems: MediaItem[] = [];

  savePendingUpload(upload: PendingMediaUpload): Promise<void> {
    this.pendingUploads.set(upload.uploadId, upload);
    return Promise.resolve();
  }

  findPendingUpload(uploadId: string): Promise<PendingMediaUpload | null> {
    return Promise.resolve(this.pendingUploads.get(uploadId) ?? null);
  }

  saveMediaItem(media: MediaItem): Promise<void> {
    this.savedItems.push(media);
    return Promise.resolve();
  }
}

function makePresignUseCase(options: {
  storage?: FakeObjectStorage;
  repository?: InMemoryMediaRepository;
  ids?: SequenceIdGenerator;
} = {}) {
  const storage = options.storage ?? new FakeObjectStorage();
  const repository = options.repository ?? new InMemoryMediaRepository();

  return {
    storage,
    repository,
    presign: new PresignUploadUseCase({
      storage,
      repository,
      ids: options.ids ?? new SequenceIdGenerator(['upload-1']),
      clock: new FakeClock()
    })
  };
}

function makeFinalizeUseCase(options: {
  storage?: FakeObjectStorage;
  repository?: InMemoryMediaRepository;
  ids?: SequenceIdGenerator;
} = {}) {
  const storage = options.storage ?? new FakeObjectStorage();
  const repository = options.repository ?? new InMemoryMediaRepository();

  return {
    storage,
    repository,
    finalize: new FinalizeMediaUseCase({
      storage,
      repository,
      ids: options.ids ?? new SequenceIdGenerator(['media-1']),
      clock: new FakeClock()
    })
  };
}

function pendingUpload(overrides: Partial<PendingMediaUpload> = {}): PendingMediaUpload {
  return {
    uploadId: 'upload-1',
    storageKey: 'uploads/upload-1/header.png',
    filename: 'header.png',
    mimeType: 'image/png',
    sizeBytes: 1024,
    uploadedBy: 'editor-1',
    expiresAt: new Date('2026-06-17T12:45:00.000Z'),
    ...overrides
  };
}

describe('media upload pipeline', () => {
  it('presigns an allowed upload and records a pending upload', async () => {
    const { presign, storage, repository } = makePresignUseCase();

    const result = await presign.execute({
      filename: ' Header.PNG ',
      mimeType: 'image/png',
      sizeBytes: 1024,
      uploadedBy: 'editor-1'
    });

    const expiresAt = new Date('2026-06-17T12:45:00.000Z');
    expect(result).toEqual({
      uploadId: 'upload-1',
      storageKey: 'uploads/upload-1/header.png',
      uploadUrl: 'https://storage.local/uploads/upload-1/header.png',
      expiresAt
    });
    expect(storage.presignRequests).toEqual([
      {
        storageKey: 'uploads/upload-1/header.png',
        mimeType: 'image/png',
        sizeBytes: 1024,
        expiresAt
      }
    ]);
    expect(repository.pendingUploads.get('upload-1')).toEqual({
      uploadId: 'upload-1',
      storageKey: 'uploads/upload-1/header.png',
      filename: 'header.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
      uploadedBy: 'editor-1',
      expiresAt
    });
  });

  it('presigns JPEG uploads with jpg and jpeg filename extensions', async () => {
    const { presign, repository } = makePresignUseCase({
      ids: new SequenceIdGenerator(['upload-jpg', 'upload-jpeg'])
    });

    const jpg = await presign.execute({
      filename: 'photo.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 2048,
      uploadedBy: 'editor-1'
    });
    const jpeg = await presign.execute({
      filename: 'photo.jpeg',
      mimeType: 'image/jpeg',
      sizeBytes: 2048,
      uploadedBy: 'editor-1'
    });

    expect(jpg.storageKey).toBe('uploads/upload-jpg/photo.jpg');
    expect(jpeg.storageKey).toBe('uploads/upload-jpeg/photo.jpeg');
    expect(repository.pendingUploads.size).toBe(2);
  });

  it('rejects unsupported media types, oversize files, and mismatched filename extensions before presign', async () => {
    const { presign, storage, repository } = makePresignUseCase();

    await expect(
      presign.execute({
        filename: 'movie.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 1024,
        uploadedBy: 'editor-1'
      })
    ).rejects.toBeInstanceOf(UnsupportedMediaTypeError);
    await expect(
      presign.execute({
        filename: 'huge.png',
        mimeType: 'image/png',
        sizeBytes: twentyMegabytes + 1,
        uploadedBy: 'editor-1'
      })
    ).rejects.toBeInstanceOf(MediaFileTooLargeError);
    await expect(
      presign.execute({
        filename: 'document.pdf',
        mimeType: 'image/png',
        sizeBytes: 1024,
        uploadedBy: 'editor-1'
      })
    ).rejects.toBeInstanceOf(MediaMetadataValidationError);

    expect(storage.presignRequests).toEqual([]);
    expect(repository.pendingUploads.size).toBe(0);
  });

  it('rejects unsafe or empty filenames before presign', async () => {
    const { presign, storage, repository } = makePresignUseCase();

    await expect(
      presign.execute({
        filename: '   ',
        mimeType: 'image/png',
        sizeBytes: 1024,
        uploadedBy: 'editor-1'
      })
    ).rejects.toBeInstanceOf(MediaMetadataValidationError);
    await expect(
      presign.execute({
        filename: '../secret.png',
        mimeType: 'image/png',
        sizeBytes: 1024,
        uploadedBy: 'editor-1'
      })
    ).rejects.toBeInstanceOf(MediaMetadataValidationError);

    expect(storage.presignRequests).toEqual([]);
    expect(repository.pendingUploads.size).toBe(0);
  });

  it('finalizes an uploaded object into a media item', async () => {
    const repository = new InMemoryMediaRepository();
    const storage = new FakeObjectStorage();
    const upload = pendingUpload();
    await repository.savePendingUpload(upload);
    storage.uploadedObjects.set(upload.storageKey, {
      storageKey: upload.storageKey,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes
    });
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    const result = await finalize.execute({
      uploadId: upload.uploadId,
      altText: ' Header image ',
      caption: ' Homepage hero '
    });

    expect(result).toEqual({
      mediaId: 'media-1',
      storageKey: upload.storageKey,
      filename: 'header.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
      uploadedBy: 'editor-1',
      uploadedAt: now
    });
    expect(repository.savedItems).toHaveLength(1);
    expect(repository.savedItems[0]?.altText).toBe('Header image');
    expect(repository.savedItems[0]?.caption).toBe('Homepage hero');
    expect(repository.savedItems[0]?.pullDomainEvents()).toEqual([
      {
        type: 'MediaUploaded',
        mediaId: 'media-1',
        occurredAt: now
      }
    ]);
  });

  it('finalizes media with empty editable metadata when alt text and caption are omitted', async () => {
    const repository = new InMemoryMediaRepository();
    const storage = new FakeObjectStorage();
    const upload = pendingUpload({
      filename: 'brief.pdf',
      storageKey: 'uploads/upload-1/brief.pdf',
      mimeType: 'application/pdf'
    });
    await repository.savePendingUpload(upload);
    storage.uploadedObjects.set(upload.storageKey, {
      storageKey: upload.storageKey,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes
    });
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    await finalize.execute({ uploadId: upload.uploadId });

    expect(repository.savedItems[0]?.altText).toBe('');
    expect(repository.savedItems[0]?.caption).toBe('');
  });

  it('rejects finalize when no pending upload exists', async () => {
    const { finalize, repository } = makeFinalizeUseCase();

    await expect(finalize.execute({ uploadId: 'missing-upload' })).rejects.toBeInstanceOf(PendingUploadNotFoundError);

    expect(repository.savedItems).toEqual([]);
  });

  it('rejects finalize when object storage has no uploaded object', async () => {
    const repository = new InMemoryMediaRepository();
    await repository.savePendingUpload(pendingUpload());
    const { finalize } = makeFinalizeUseCase({ repository });

    await expect(finalize.execute({ uploadId: 'upload-1' })).rejects.toBeInstanceOf(UploadedObjectNotFoundError);

    expect(repository.savedItems).toEqual([]);
  });

  it('rejects finalize when uploaded object metadata does not match the presigned request', async () => {
    const repository = new InMemoryMediaRepository();
    const storage = new FakeObjectStorage();
    const upload = pendingUpload();
    await repository.savePendingUpload(upload);
    storage.uploadedObjects.set(upload.storageKey, {
      storageKey: upload.storageKey,
      mimeType: 'application/pdf',
      sizeBytes: upload.sizeBytes
    });
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    await expect(finalize.execute({ uploadId: upload.uploadId })).rejects.toBeInstanceOf(UploadedObjectMismatchError);

    expect(repository.savedItems).toEqual([]);
  });

  it('rejects finalize when uploaded object storage key or size does not match the presigned request', async () => {
    for (const storedObject of [
      {
        storageKey: 'uploads/other/header.png',
        mimeType: 'image/png',
        sizeBytes: 1024
      },
      {
        storageKey: 'uploads/upload-1/header.png',
        mimeType: 'image/png',
        sizeBytes: 2048
      }
    ]) {
      const repository = new InMemoryMediaRepository();
      const storage = new FakeObjectStorage();
      const upload = pendingUpload();
      await repository.savePendingUpload(upload);
      storage.uploadedObjects.set(upload.storageKey, storedObject);
      const { finalize } = makeFinalizeUseCase({ storage, repository });

      await expect(finalize.execute({ uploadId: upload.uploadId })).rejects.toBeInstanceOf(UploadedObjectMismatchError);

      expect(repository.savedItems).toEqual([]);
    }
  });
});
