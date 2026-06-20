import type { MediaVariant } from './media-management-dependencies.port.js';

export type MediaVariantJob = {
  jobId: string;
  mediaId: string;
  storageKey: string;
  mimeType: string;
};

export type GeneratedVariant = {
  name: 'thumbnail' | 'medium';
  bytes: Uint8Array;
  width: number;
  height: number;
  mimeType: string;
};

export interface MediaVariantJobRepository {
  claimNext(): Promise<MediaVariantJob | null>;
  complete(jobId: string, variants: Record<string, MediaVariant>): Promise<void>;
  fail(jobId: string, reason: string): Promise<void>;
}

export interface MediaVariantStorage {
  readObject(storageKey: string): Promise<Uint8Array>;
  writeObject(storageKey: string, bytes: Uint8Array, mimeType: string): Promise<void>;
}

export interface ImageVariantProcessor {
  generate(source: Uint8Array, mimeType: string): Promise<GeneratedVariant[]>;
}
