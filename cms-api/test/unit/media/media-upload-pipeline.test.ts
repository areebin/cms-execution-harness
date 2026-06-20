import { describe, expect, it } from 'vitest';

import type { MediaItem } from '../../../src/modules/media/domain/media-item.js';
import {
  FinalizeMediaUseCase,
  PendingUploadNotFoundError,
  UploadedObjectMismatchError,
  UploadedObjectNotFoundError,
  UploadedObjectSignatureError
} from '../../../src/modules/media/application/use-cases/finalize-media.use-case.js';
import {
  MediaFileTooLargeError,
  MediaMetadataValidationError,
  PresignUploadUseCase,
  UnsupportedMediaTypeError
} from '../../../src/modules/media/application/use-cases/presign-upload.use-case.js';
import type {
  Clock,
  FinalizeMediaPersistenceInput,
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
  readonly objectPrefixes = new Map<string, Uint8Array>();

  createPresignedUpload(request: PresignUploadRequest): Promise<PresignedUpload> {
    this.presignRequests.push(request);
    return Promise.resolve({
      uploadUrl: `https://storage.local/${request.storageKey}`
    });
  }

  headObject(storageKey: string): Promise<StoredObjectMetadata | null> {
    return Promise.resolve(this.uploadedObjects.get(storageKey) ?? null);
  }

  readObjectPrefix(storageKey: string): Promise<Uint8Array | null> {
    return Promise.resolve(this.objectPrefixes.get(storageKey) ?? null);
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

  finalizeMedia(input: FinalizeMediaPersistenceInput): Promise<void> {
    this.savedItems.push(input.media);
    this.pendingUploads.delete(input.uploadId);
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
      clock: new FakeClock(),
      actors: { findById: () => Promise.resolve({ id: 'editor-1', role: 'editor', status: 'active' }) },
      authorizer: { canUploadMedia: () => true }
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
      ids: options.ids ?? new SequenceIdGenerator(['media-1', 'audit-1']),
      clock: new FakeClock(),
      actors: { findById: () => Promise.resolve({ id: 'editor-1', role: 'editor', status: 'active' }) },
      authorizer: { canFinalizeMedia: () => true }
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

  it('rejects presign for a deactivated or unauthorized actor before storage access', async () => {
    const storage = new FakeObjectStorage();
    const repository = new InMemoryMediaRepository();
    const base = {
      storage,
      repository,
      ids: new SequenceIdGenerator(['upload-1']),
      clock: new FakeClock()
    };
    const command = {
      filename: 'header.png', mimeType: 'image/png', sizeBytes: 1024, uploadedBy: 'author-1'
    };
    const inactive = new PresignUploadUseCase({
      ...base,
      actors: { findById: () => Promise.resolve({ id: 'author-1', role: 'author', status: 'deactivated' }) },
      authorizer: { canUploadMedia: () => true }
    });
    const forbidden = new PresignUploadUseCase({
      ...base,
      actors: { findById: () => Promise.resolve({ id: 'author-1', role: 'author', status: 'active' }) },
      authorizer: { canUploadMedia: () => false }
    });

    await expect(inactive.execute(command)).rejects.toThrow('Media actor is inactive');
    await expect(forbidden.execute(command)).rejects.toThrow('Actor is not allowed to upload media');
    expect(storage.presignRequests).toEqual([]);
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
    storage.objectPrefixes.set(upload.storageKey, Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
    ]));
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    const result = await finalize.execute({
      uploadId: upload.uploadId,
      actorId: 'editor-1',
      actorIp: '127.0.0.1',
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
    storage.objectPrefixes.set(upload.storageKey, new TextEncoder().encode('%PDF-1.7'));
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    await finalize.execute({
      uploadId: upload.uploadId, actorId: 'editor-1', actorIp: '127.0.0.1'
    });

    expect(repository.savedItems[0]?.altText).toBe('');
    expect(repository.savedItems[0]?.caption).toBe('');
  });

  it('rejects finalize when no pending upload exists', async () => {
    const { finalize, repository } = makeFinalizeUseCase();

    await expect(finalize.execute({
      uploadId: 'missing-upload', actorId: 'editor-1', actorIp: '127.0.0.1'
    })).rejects.toBeInstanceOf(PendingUploadNotFoundError);

    expect(repository.savedItems).toEqual([]);
  });

  it('rejects finalize when object storage has no uploaded object', async () => {
    const repository = new InMemoryMediaRepository();
    await repository.savePendingUpload(pendingUpload());
    const { finalize } = makeFinalizeUseCase({ repository });

    await expect(finalize.execute({
      uploadId: 'upload-1', actorId: 'editor-1', actorIp: '127.0.0.1'
    })).rejects.toBeInstanceOf(UploadedObjectNotFoundError);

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

    await expect(finalize.execute({
      uploadId: upload.uploadId, actorId: 'editor-1', actorIp: '127.0.0.1'
    })).rejects.toBeInstanceOf(UploadedObjectMismatchError);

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

      await expect(finalize.execute({
        uploadId: upload.uploadId, actorId: 'editor-1', actorIp: '127.0.0.1'
      })).rejects.toBeInstanceOf(UploadedObjectMismatchError);

      expect(repository.savedItems).toEqual([]);
    }
  });

  it('rejects an uploaded object whose magic bytes do not match its declared media type', async () => {
    const repository = new InMemoryMediaRepository();
    const storage = new FakeObjectStorage();
    const upload = pendingUpload();
    await repository.savePendingUpload(upload);
    storage.uploadedObjects.set(upload.storageKey, {
      storageKey: upload.storageKey,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes
    });
    storage.objectPrefixes.set(upload.storageKey, new TextEncoder().encode('%PDF-1.7'));
    const { finalize } = makeFinalizeUseCase({ storage, repository });

    await expect(finalize.execute({
      uploadId: upload.uploadId, actorId: 'editor-1', actorIp: '127.0.0.1'
    }))
      .rejects.toBeInstanceOf(UploadedObjectSignatureError);
    expect(repository.savedItems).toEqual([]);
  });
});
