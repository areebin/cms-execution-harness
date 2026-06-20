import type { PresignUpload, PresignUploadCommand, PresignUploadResult } from '../ports/in/presign-upload.port.js';
import type {
  Clock,
  IdGenerator,
  MediaActorRepository,
  MediaRepository,
  MediaUploadAuthorizer,
  ObjectStorage
} from '../ports/out/media-upload-dependencies.port.js';

export class PresignMediaActorNotFoundError extends Error {
  constructor() {
    super('Media actor not found');
    this.name = 'PresignMediaActorNotFoundError';
  }
}

export class PresignMediaActorInactiveError extends Error {
  constructor() {
    super('Media actor is inactive');
    this.name = 'PresignMediaActorInactiveError';
  }
}

export class PresignMediaForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to upload media');
    this.name = 'PresignMediaForbiddenError';
  }
}

const maxUploadSizeBytes = 20 * 1024 * 1024;
const presignTtlMs = 15 * 60 * 1000;

const allowedExtensionsByMimeType = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf'
} as const;

export class UnsupportedMediaTypeError extends Error {
  constructor(mimeType: string) {
    super(`Unsupported media type: ${mimeType}`);
    this.name = 'UnsupportedMediaTypeError';
  }
}

export class MediaFileTooLargeError extends Error {
  constructor(sizeBytes: number) {
    super(`Media file is too large: ${sizeBytes} bytes`);
    this.name = 'MediaFileTooLargeError';
  }
}

export class MediaMetadataValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaMetadataValidationError';
  }
}

type PresignUploadDependencies = {
  storage: ObjectStorage;
  repository: MediaRepository;
  ids: IdGenerator;
  clock: Clock;
  actors: MediaActorRepository;
  authorizer: MediaUploadAuthorizer;
};

export class PresignUploadUseCase implements PresignUpload {
  constructor(private readonly dependencies: PresignUploadDependencies) {}

  async execute(command: PresignUploadCommand): Promise<PresignUploadResult> {
    const actor = await this.dependencies.actors.findById(command.uploadedBy);
    if (actor === null) throw new PresignMediaActorNotFoundError();
    if (actor.status !== 'active') throw new PresignMediaActorInactiveError();
    if (!this.dependencies.authorizer.canUploadMedia(actor.role)) {
      throw new PresignMediaForbiddenError();
    }

    const filename = normalizeFilename(command.filename);
    const expectedExtension = allowedExtensionsByMimeType[command.mimeType as keyof typeof allowedExtensionsByMimeType];

    if (!expectedExtension) {
      throw new UnsupportedMediaTypeError(command.mimeType);
    }

    if (command.sizeBytes > maxUploadSizeBytes) {
      throw new MediaFileTooLargeError(command.sizeBytes);
    }

    if (!filenameHasExpectedExtension(filename, expectedExtension, command.mimeType)) {
      throw new MediaMetadataValidationError(`Filename extension does not match ${command.mimeType}`);
    }

    const uploadId = this.dependencies.ids.nextId();
    const storageKey = `uploads/${uploadId}/${filename}`;
    const expiresAt = new Date(this.dependencies.clock.now().getTime() + presignTtlMs);
    const presigned = await this.dependencies.storage.createPresignedUpload({
      storageKey,
      mimeType: command.mimeType,
      sizeBytes: command.sizeBytes,
      expiresAt
    });

    await this.dependencies.repository.savePendingUpload({
      uploadId,
      storageKey,
      filename,
      mimeType: command.mimeType,
      sizeBytes: command.sizeBytes,
      uploadedBy: command.uploadedBy,
      expiresAt
    });

    return {
      uploadId,
      storageKey,
      uploadUrl: presigned.uploadUrl,
      expiresAt
    };
  }
}

function normalizeFilename(filename: string): string {
  const normalized = filename.trim().toLowerCase();

  if (normalized.length === 0 || normalized.includes('/') || normalized.includes('\\')) {
    throw new MediaMetadataValidationError('Filename must be a plain file name');
  }

  return normalized;
}

function filenameHasExpectedExtension(filename: string, expectedExtension: string, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') {
    return filename.endsWith('.jpg') || filename.endsWith('.jpeg');
  }

  return filename.endsWith(`.${expectedExtension}`);
}
