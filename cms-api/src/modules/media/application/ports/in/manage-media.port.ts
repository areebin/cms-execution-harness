import type { StoredMedia } from '../out/media-management-dependencies.port.js';

export type ListMediaCommand = {
  actorId: string;
  search?: string;
  uploadedBy?: string;
  uploadedFrom?: Date;
  uploadedTo?: Date;
  page: number;
  pageSize: number;
};

export interface ListMedia {
  execute(command: ListMediaCommand): Promise<{ items: StoredMedia[]; total: number }>;
}

export type UpdateMediaMetadataCommand = {
  actorId: string;
  mediaId: string;
  altText: string;
  caption: string;
};

export interface UpdateMediaMetadata {
  execute(command: UpdateMediaMetadataCommand): Promise<StoredMedia>;
}

export type DeleteMediaCommand = {
  actorId: string;
  actorIp: string;
  mediaId: string;
  force: boolean;
};

export interface DeleteMedia {
  execute(command: DeleteMediaCommand): Promise<void>;
}
