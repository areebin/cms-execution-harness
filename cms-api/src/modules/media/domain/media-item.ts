export type MediaUploadedEvent = {
  type: 'MediaUploaded';
  mediaId: string;
  occurredAt: Date;
};

export type MediaDomainEvent = MediaUploadedEvent;

export type CreateMediaItemInput = {
  id: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: Date;
  altText?: string;
  caption?: string;
};

export class MediaItem {
  private readonly events: MediaDomainEvent[] = [];

  private constructor(
    public readonly id: string,
    public readonly storageKey: string,
    public readonly filename: string,
    public readonly mimeType: string,
    public readonly sizeBytes: number,
    public readonly uploadedBy: string,
    public readonly uploadedAt: Date,
    public readonly altText: string,
    public readonly caption: string
  ) {}

  static finalize(input: CreateMediaItemInput): MediaItem {
    const media = new MediaItem(
      input.id,
      input.storageKey,
      input.filename,
      input.mimeType,
      input.sizeBytes,
      input.uploadedBy,
      input.uploadedAt,
      input.altText?.trim() ?? '',
      input.caption?.trim() ?? ''
    );
    media.events.push({
      type: 'MediaUploaded',
      mediaId: media.id,
      occurredAt: media.uploadedAt
    });
    return media;
  }

  pullDomainEvents(): MediaDomainEvent[] {
    return this.events.splice(0);
  }
}
