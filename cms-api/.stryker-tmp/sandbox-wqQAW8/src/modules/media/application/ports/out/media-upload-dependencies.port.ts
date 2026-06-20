// @ts-nocheck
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
export interface ObjectStorage {
  createPresignedUpload(request: PresignUploadRequest): Promise<PresignedUpload>;
  headObject(storageKey: string): Promise<StoredObjectMetadata | null>;
}
export interface MediaRepository {
  savePendingUpload(upload: PendingMediaUpload): Promise<void>;
  findPendingUpload(uploadId: string): Promise<PendingMediaUpload | null>;
  saveMediaItem(media: MediaItem): Promise<void>;
}
export interface IdGenerator {
  nextId(): string;
}
export interface Clock {
  now(): Date;
}