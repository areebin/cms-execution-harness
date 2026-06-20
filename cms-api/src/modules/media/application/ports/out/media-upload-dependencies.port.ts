import type { MediaItem } from '../../../domain/media-item.js';

export type PendingMediaUpload = {
  uploadId: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  expiresAt: Date;
};

export type PresignUploadRequest = {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  expiresAt: Date;
};

export type PresignedUpload = {
  uploadUrl: string;
};

export type StoredObjectMetadata = {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
};

export type MediaActor = { id: string; role: string; status: string };

export type FinalizeMediaPersistenceInput = {
  uploadId: string;
  media: MediaItem;
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'media.uploaded';
    targetType: 'media';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};

export interface ObjectStorage {
  createPresignedUpload(request: PresignUploadRequest): Promise<PresignedUpload>;
  headObject(storageKey: string): Promise<StoredObjectMetadata | null>;
  readObjectPrefix(storageKey: string, byteLength: number): Promise<Uint8Array | null>;
}

export interface MediaRepository {
  savePendingUpload(upload: PendingMediaUpload): Promise<void>;
  findPendingUpload(uploadId: string): Promise<PendingMediaUpload | null>;
  finalizeMedia(input: FinalizeMediaPersistenceInput): Promise<void>;
}

export interface MediaActorRepository {
  findById(id: string): Promise<MediaActor | null>;
}

export interface MediaAuthorizer {
  canFinalizeMedia(decision: { role: string; actorId: string; uploadedBy: string }): boolean;
}

export interface MediaUploadAuthorizer {
  canUploadMedia(role: string): boolean;
}

export interface IdGenerator {
  nextId(): string;
}

export interface Clock {
  now(): Date;
}
