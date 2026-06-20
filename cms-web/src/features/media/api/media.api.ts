export type MediaVariant = { storageKey: string; width: number; height: number };

export type MediaItem = {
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
  uploadedAt: string;
  variants: Record<string, MediaVariant>;
};

export type MediaListFilters = {
  search?: string;
  uploadedBy?: string;
  uploadedFrom?: string;
  uploadedTo?: string;
  page?: number;
  pageSize?: number;
};

export interface MediaGateway {
  list(accessToken: string, filters?: MediaListFilters): Promise<{ items: MediaItem[]; total: number }>;
  upload(
    accessToken: string,
    file: File,
    metadata: { altText: string; caption: string }
  ): Promise<{ mediaId: string }>;
  updateMetadata(
    accessToken: string,
    mediaId: string,
    metadata: { altText: string; caption: string }
  ): Promise<MediaItem>;
  delete(accessToken: string, mediaId: string, force?: boolean): Promise<void>;
}

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class HttpMediaGateway implements MediaGateway {
  constructor(private readonly fetcher: FetchLike) {}

  async list(accessToken: string, filters: MediaListFilters = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && String(value).length > 0) query.set(key, String(value));
    }
    const suffix = query.size === 0 ? '' : `?${query.toString()}`;
    const response = await this.fetcher(`/api/admin/media${suffix}`, {
      headers: { authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) throw new Error('Unable to load media');
    const body: unknown = await response.json();
    if (!isMediaList(body)) throw new Error('Media response is invalid');
    return body;
  }

  async upload(
    accessToken: string,
    file: File,
    metadata: { altText: string; caption: string }
  ): Promise<{ mediaId: string }> {
    const presignResponse = await this.fetcher('/api/admin/media/presign', {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ filename: file.name, mimeType: file.type, sizeBytes: file.size })
    });
    if (!presignResponse.ok) throw new Error('Unable to prepare media upload');
    const presign: unknown = await presignResponse.json();
    if (!isPresignResponse(presign)) throw new Error('Media upload response is invalid');

    const uploadResponse = await this.fetcher(presign.uploadUrl, {
      method: 'PUT', headers: { 'content-type': file.type }, body: file
    });
    if (!uploadResponse.ok) throw new Error('Unable to upload media');

    const finalizeResponse = await this.fetcher('/api/admin/media', {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ uploadId: presign.uploadId, ...metadata })
    });
    if (!finalizeResponse.ok) throw new Error('Unable to finalize media upload');
    const finalized: unknown = await finalizeResponse.json();
    if (!isFinalizedMedia(finalized)) throw new Error('Finalized media response is invalid');
    return { mediaId: finalized.mediaId };
  }

  async updateMetadata(
    accessToken: string,
    mediaId: string,
    metadata: { altText: string; caption: string }
  ): Promise<MediaItem> {
    const response = await this.fetcher(`/api/admin/media/${mediaId}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
      body: JSON.stringify(metadata)
    });
    if (!response.ok) throw new Error('Unable to update media');
    const body: unknown = await response.json();
    if (!isMediaItem(body)) throw new Error('Media response is invalid');
    return body;
  }

  async delete(accessToken: string, mediaId: string, force = false): Promise<void> {
    const response = await this.fetcher(`/api/admin/media/${mediaId}?force=${String(force)}`, {
      method: 'DELETE', headers: { authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) throw new Error(response.status === 409
      ? 'Media is still referenced by content'
      : 'Unable to delete media');
  }
}

function isPresignResponse(value: unknown): value is { uploadId: string; uploadUrl: string } {
  return isRecord(value) && typeof value.uploadId === 'string' && typeof value.uploadUrl === 'string';
}

function isFinalizedMedia(value: unknown): value is { mediaId: string } {
  return isRecord(value) && typeof value.mediaId === 'string';
}

function isMediaList(value: unknown): value is { items: MediaItem[]; total: number } {
  return isRecord(value) && Array.isArray(value.items) && value.items.every(isMediaItem) &&
    typeof value.total === 'number';
}

function isMediaItem(value: unknown): value is MediaItem {
  return isRecord(value) && typeof value.id === 'string' && typeof value.filename === 'string' &&
    typeof value.storageKey === 'string' && typeof value.mimeType === 'string' &&
    typeof value.sizeBytes === 'number' && typeof value.altText === 'string' &&
    typeof value.caption === 'string' && typeof value.uploadedBy === 'string' &&
    typeof value.uploadedAt === 'string' && isRecord(value.variants);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
