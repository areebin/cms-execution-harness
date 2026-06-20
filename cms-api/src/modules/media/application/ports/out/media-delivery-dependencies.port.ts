import type { StoredMedia } from './media-management-dependencies.port.js';

export interface PublicMediaRepository {
  findById(mediaId: string): Promise<StoredMedia | null>;
}

export interface MediaDeliverySigner {
  sign(storageKey: string): Promise<string>;
}
