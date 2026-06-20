import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand
} from '@aws-sdk/client-s3';

import type {
  ObjectStorage,
  PresignedUpload,
  PresignUploadRequest,
  StoredObjectMetadata
} from '../../../application/ports/out/media-upload-dependencies.port.js';
import type { MediaVariantStorage } from '../../../application/ports/out/media-variant-dependencies.port.js';
import type { MediaDeliverySigner } from '../../../application/ports/out/media-delivery-dependencies.port.js';

type S3ClientLike = { send(command: object): Promise<unknown> };
type Presign = (
  client: S3ClientLike,
  command: PutObjectCommand | GetObjectCommand,
  options: { expiresIn: number }
) => Promise<string>;

export class S3ObjectStorage implements ObjectStorage, MediaVariantStorage, MediaDeliverySigner {
  constructor(
    private readonly client: S3ClientLike,
    private readonly bucket: string,
    private readonly presign: Presign,
    private readonly now: () => Date
  ) {}

  async createPresignedUpload(request: PresignUploadRequest): Promise<PresignedUpload> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: request.storageKey,
      ContentType: request.mimeType,
      ContentLength: request.sizeBytes
    });
    const expiresIn = Math.max(
      1,
      Math.floor((request.expiresAt.getTime() - this.now().getTime()) / 1000)
    );
    return { uploadUrl: await this.presign(this.client, command, { expiresIn }) };
  }

  async headObject(storageKey: string): Promise<StoredObjectMetadata | null> {
    try {
      const result = asRecord(await this.client.send(new HeadObjectCommand({
        Bucket: this.bucket,
        Key: storageKey
      })));
      if (typeof result.ContentType !== 'string' || typeof result.ContentLength !== 'number') {
        return null;
      }
      return {
        storageKey,
        mimeType: result.ContentType,
        sizeBytes: result.ContentLength
      };
    } catch (error: unknown) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async readObjectPrefix(storageKey: string, byteLength: number): Promise<Uint8Array | null> {
    try {
      const result = asRecord(await this.client.send(new GetObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Range: `bytes=0-${byteLength - 1}`
      })));
      const body = result.Body;
      if (!hasByteArrayTransformer(body)) return null;
      return await body.transformToByteArray();
    } catch (error: unknown) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async readObject(storageKey: string): Promise<Uint8Array> {
    const result = asRecord(await this.client.send(new GetObjectCommand({
      Bucket: this.bucket,
      Key: storageKey
    })));
    if (!hasByteArrayTransformer(result.Body)) throw new Error(`Object body is unavailable: ${storageKey}`);
    return result.Body.transformToByteArray();
  }

  async writeObject(storageKey: string, bytes: Uint8Array, mimeType: string): Promise<void> {
    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: storageKey,
      ContentType: mimeType,
      Body: bytes
    }));
  }

  sign(storageKey: string): Promise<string> {
    return this.presign(this.client, new GetObjectCommand({
      Bucket: this.bucket,
      Key: storageKey
    }), { expiresIn: 300 });
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};
}

function hasByteArrayTransformer(
  value: unknown
): value is { transformToByteArray(): Promise<Uint8Array> } {
  return value !== null && typeof value === 'object' &&
    'transformToByteArray' in value && typeof value.transformToByteArray === 'function';
}

function isNotFound(error: unknown): boolean {
  if (error === null || typeof error !== 'object') return false;
  const record = error as Record<string, unknown>;
  const metadata = record.$metadata;
  return record.name === 'NoSuchKey' || (
    metadata !== null && typeof metadata === 'object' &&
    (metadata as Record<string, unknown>).httpStatusCode === 404
  );
}
