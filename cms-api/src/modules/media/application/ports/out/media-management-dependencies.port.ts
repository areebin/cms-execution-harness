import type { Clock, IdGenerator, MediaActorRepository } from './media-upload-dependencies.port.js';

export type MediaVariant = { storageKey: string; width: number; height: number };

export type StoredMedia = {
  id: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  altText: string;
  caption: string;
  uploadedBy: string;
  uploadedAt: Date;
  variants: Record<string, MediaVariant>;
};

export type MediaListQuery = {
  search?: string;
  uploadedBy?: string;
  uploadedFrom?: Date;
  uploadedTo?: Date;
  page: number;
  pageSize: number;
};

export type DeleteMediaPersistenceInput = {
  mediaId: string;
  deletedAt: Date;
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'media.deleted';
    targetType: 'media';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};

export interface MediaManagementRepository {
  list(query: MediaListQuery): Promise<{ items: StoredMedia[]; total: number }>;
  findById(mediaId: string): Promise<StoredMedia | null>;
  updateMetadata(mediaId: string, metadata: { altText: string; caption: string }): Promise<StoredMedia>;
  countContentReferences(mediaId: string): Promise<number>;
  delete(input: DeleteMediaPersistenceInput): Promise<void>;
}

export interface MediaManagementAuthorizer {
  canManageMedia(decision: { role: string; actorId: string; uploadedBy: string }): boolean;
  canForceDeleteMedia(role: string): boolean;
}

export type MediaManagementDependencies = {
  repository: MediaManagementRepository;
  actors: MediaActorRepository;
};

export type AuthorizedMediaManagementDependencies = MediaManagementDependencies & {
  authorizer: MediaManagementAuthorizer;
};

export type DeleteMediaDependencies = AuthorizedMediaManagementDependencies & {
  ids: IdGenerator;
  clock: Clock;
};
