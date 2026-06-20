import { MediaItem } from '../../domain/media-item.js';
import type { FinalizeMedia, FinalizeMediaCommand, FinalizeMediaResult } from '../ports/in/finalize-media.port.js';
import type {
  Clock,
  IdGenerator,
  MediaActorRepository,
  MediaAuthorizer,
  MediaRepository,
  ObjectStorage
} from '../ports/out/media-upload-dependencies.port.js';

export class MediaActorNotFoundError extends Error {
  constructor() {
    super('Media actor not found');
    this.name = 'MediaActorNotFoundError';
  }
}

export class MediaActorInactiveError extends Error {
  constructor() {
    super('Media actor is inactive');
    this.name = 'MediaActorInactiveError';
  }
}

export class FinalizeMediaForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to finalize this upload');
    this.name = 'FinalizeMediaForbiddenError';
  }
}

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

export class UploadedObjectSignatureError extends Error {
  constructor(storageKey: string) {
    super(`Uploaded object signature is invalid: ${storageKey}`);
    this.name = 'UploadedObjectSignatureError';
  }
}

type FinalizeMediaDependencies = {
  storage: ObjectStorage;
  repository: MediaRepository;
  ids: IdGenerator;
  clock: Clock;
  actors: MediaActorRepository;
  authorizer: MediaAuthorizer;
};

export class FinalizeMediaUseCase implements FinalizeMedia {
  constructor(private readonly dependencies: FinalizeMediaDependencies) {}

  async execute(command: FinalizeMediaCommand): Promise<FinalizeMediaResult> {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (actor === null) throw new MediaActorNotFoundError();
    if (actor.status !== 'active') throw new MediaActorInactiveError();

    const pendingUpload = await this.dependencies.repository.findPendingUpload(command.uploadId);

    if (!pendingUpload) {
      throw new PendingUploadNotFoundError(command.uploadId);
    }
    if (!this.dependencies.authorizer.canFinalizeMedia({
      role: actor.role,
      actorId: actor.id,
      uploadedBy: pendingUpload.uploadedBy
    })) {
      throw new FinalizeMediaForbiddenError();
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

    const prefix = await this.dependencies.storage.readObjectPrefix(
      pendingUpload.storageKey,
      512
    );
    if (prefix === null || !matchesMediaSignature(prefix, pendingUpload.mimeType)) {
      throw new UploadedObjectSignatureError(pendingUpload.storageKey);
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

    await this.dependencies.repository.finalizeMedia({
      uploadId: pendingUpload.uploadId,
      media,
      audit: {
        id: this.dependencies.ids.nextId(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'media.uploaded',
        targetType: 'media',
        targetId: media.id,
        summary: `Uploaded media: ${media.filename}`,
        occurredAt: media.uploadedAt
      }
    });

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

function matchesMediaSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === 'image/png') {
    return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }
  if (mimeType === 'image/jpeg') {
    return startsWith(bytes, [0xff, 0xd8, 0xff]);
  }
  if (mimeType === 'image/webp') {
    return ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP';
  }
  if (mimeType === 'image/gif') {
    const signature = ascii(bytes, 0, 6);
    return signature === 'GIF87a' || signature === 'GIF89a';
  }
  if (mimeType === 'application/pdf') {
    return ascii(bytes, 0, 5) === '%PDF-';
  }
  if (mimeType === 'image/svg+xml') {
    const markup = new TextDecoder().decode(bytes).trim().toLowerCase();
    const hasSvgRoot = markup.startsWith('<svg') || /^<\?xml[^>]*>\s*<svg/u.test(markup);
    const hasUnsafeContent =
      /<script|\son[a-z]+\s*=|(?:href|src)\s*=\s*["']?\s*(?:https?:|\/\/|data:)/u.test(markup);
    return hasSvgRoot && !hasUnsafeContent;
  }
  return false;
}

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.slice(offset, offset + length));
}
