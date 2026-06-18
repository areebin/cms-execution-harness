import { MediaItem } from '../../domain/media-item.js';
import type { FinalizeMedia, FinalizeMediaCommand, FinalizeMediaResult } from '../ports/in/finalize-media.port.js';
import type { Clock, IdGenerator, MediaRepository, ObjectStorage } from '../ports/out/media-upload-dependencies.port.js';

export class PendingUploadNotFoundError extends Error {
  constructor(uploadId: string) {
    super(`Pending upload not found: ${uploadId}`);
    this.name = 'PendingUploadNotFoundError';
  }
}

export class UploadedObjectNotFoundError extends Error {
  constructor(storageKey: string) {
    super(`Uploaded object not found: ${storageKey}`);
    this.name = 'UploadedObjectNotFoundError';
  }
}

export class UploadedObjectMismatchError extends Error {
  constructor(storageKey: string) {
    super(`Uploaded object metadata does not match pending upload: ${storageKey}`);
    this.name = 'UploadedObjectMismatchError';
  }
}

type FinalizeMediaDependencies = {
  storage: ObjectStorage;
  repository: MediaRepository;
  ids: IdGenerator;
  clock: Clock;
};

export class FinalizeMediaUseCase implements FinalizeMedia {
  constructor(private readonly dependencies: FinalizeMediaDependencies) {}

  async execute(command: FinalizeMediaCommand): Promise<FinalizeMediaResult> {
    const pendingUpload = await this.dependencies.repository.findPendingUpload(command.uploadId);

    if (!pendingUpload) {
      throw new PendingUploadNotFoundError(command.uploadId);
    }

    const storedObject = await this.dependencies.storage.headObject(pendingUpload.storageKey);

    if (!storedObject) {
      throw new UploadedObjectNotFoundError(pendingUpload.storageKey);
    }

    if (
      storedObject.storageKey !== pendingUpload.storageKey ||
      storedObject.mimeType !== pendingUpload.mimeType ||
      storedObject.sizeBytes !== pendingUpload.sizeBytes
    ) {
      throw new UploadedObjectMismatchError(pendingUpload.storageKey);
    }

    const media = MediaItem.finalize({
      id: this.dependencies.ids.nextId(),
      storageKey: pendingUpload.storageKey,
      filename: pendingUpload.filename,
      mimeType: pendingUpload.mimeType,
      sizeBytes: pendingUpload.sizeBytes,
      uploadedBy: pendingUpload.uploadedBy,
      uploadedAt: this.dependencies.clock.now(),
      ...(command.altText === undefined ? {} : { altText: command.altText }),
      ...(command.caption === undefined ? {} : { caption: command.caption })
    });

    await this.dependencies.repository.saveMediaItem(media);

    return {
      mediaId: media.id,
      storageKey: media.storageKey,
      filename: media.filename,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
      uploadedBy: media.uploadedBy,
      uploadedAt: media.uploadedAt
    };
  }
}
