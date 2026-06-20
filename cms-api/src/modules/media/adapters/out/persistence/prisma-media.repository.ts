import type {
  FinalizeMediaPersistenceInput,
  MediaRepository,
  PendingMediaUpload
} from '../../../application/ports/out/media-upload-dependencies.port.js';
import type {
  DeleteMediaPersistenceInput,
  MediaListQuery,
  MediaManagementRepository,
  StoredMedia
} from '../../../application/ports/out/media-management-dependencies.port.js';

type MediaRow = Omit<StoredMedia, 'sizeBytes' | 'width' | 'height' | 'variants'> & {
  sizeBytes: bigint;
  width: number | null;
  height: number | null;
  variants: unknown;
};
type MediaWhere = {
  deletedAt: null;
  filename?: { contains: string; mode: 'insensitive' };
  uploadedBy?: string;
  uploadedAt?: { gte?: Date; lte?: Date };
};

type MediaTransaction = {
  pendingMediaUpload: {
    deleteMany(query: {
      where: { uploadId: string; storageKey: string };
    }): Promise<{ count: number }>;
  };
  media: {
    create(query: { data: {
      id: string; storageKey: string; filename: string; mimeType: string; sizeBytes: bigint;
      uploadedBy: string; uploadedAt: Date; altText: string; caption: string;
      variants: Record<string, never>;
    } }): Promise<unknown>;
    updateMany(query: {
      where: { id: string; deletedAt: null };
      data: { deletedAt: Date };
    }): Promise<{ count: number }>;
  };
  auditEvent: {
    create(query: { data: {
      id: string; actorId: string; actorIp: string; action: string; targetType: string;
      targetId: string; summary: string; createdAt: Date;
    } }): Promise<unknown>;
  };
  mediaVariantJob: {
    create(query: { data: { mediaId: string } }): Promise<unknown>;
  };
};

export interface PrismaMediaDataSource {
  pendingMediaUpload: {
    create(query: { data: PendingMediaUpload }): Promise<unknown>;
    findUnique(query: { where: { uploadId: string } }): Promise<PendingMediaUpload | null>;
  };
  media: {
    findMany(query: { where: MediaWhere; orderBy: { uploadedAt: 'desc' }; skip: number; take: number }): Promise<MediaRow[]>;
    count(query: { where: MediaWhere }): Promise<number>;
    findFirst(query: { where: { id: string; deletedAt: null } }): Promise<MediaRow | null>;
    update(query: {
      where: { id: string };
      data: { altText: string; caption: string };
    }): Promise<MediaRow>;
  };
  content: {
    count(query: { where: { deletedAt: null; OR: Array<Record<string, string>> } }): Promise<number>;
  };
  contentMediaRef: {
    count(query: { where: { mediaId: string; content: { deletedAt: null } } }): Promise<number>;
  };
  $transaction<T>(work: (transaction: MediaTransaction) => Promise<T>): Promise<T>;
}

export class MediaFinalizeConflictError extends Error {
  constructor() {
    super('Pending media upload was already finalized');
    this.name = 'MediaFinalizeConflictError';
  }
}

export class PrismaMediaRepository implements MediaRepository, MediaManagementRepository {
  constructor(private readonly dataSource: PrismaMediaDataSource) {}

  async savePendingUpload(upload: PendingMediaUpload): Promise<void> {
    await this.dataSource.pendingMediaUpload.create({ data: upload });
  }

  findPendingUpload(uploadId: string): Promise<PendingMediaUpload | null> {
    return this.dataSource.pendingMediaUpload.findUnique({ where: { uploadId } });
  }

  async finalizeMedia(input: FinalizeMediaPersistenceInput): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      const claimed = await transaction.pendingMediaUpload.deleteMany({
        where: { uploadId: input.uploadId, storageKey: input.media.storageKey }
      });
      if (claimed.count !== 1) throw new MediaFinalizeConflictError();
      await transaction.media.create({
        data: {
          id: input.media.id,
          storageKey: input.media.storageKey,
          filename: input.media.filename,
          mimeType: input.media.mimeType,
          sizeBytes: BigInt(input.media.sizeBytes),
          uploadedBy: input.media.uploadedBy,
          uploadedAt: input.media.uploadedAt,
          altText: input.media.altText,
          caption: input.media.caption,
          variants: {}
        }
      });
      await transaction.auditEvent.create({
        data: {
          id: input.audit.id,
          actorId: input.audit.actorId,
          actorIp: input.audit.actorIp,
          action: input.audit.action,
          targetType: input.audit.targetType,
          targetId: input.audit.targetId,
          summary: input.audit.summary,
          createdAt: input.audit.occurredAt
        }
      });
      if (input.media.mimeType.startsWith('image/')) {
        await transaction.mediaVariantJob.create({ data: { mediaId: input.media.id } });
      }
    });
  }

  async list(query: MediaListQuery): Promise<{ items: StoredMedia[]; total: number }> {
    const where: MediaWhere = {
      deletedAt: null,
      ...(query.search === undefined
        ? {}
        : { filename: { contains: query.search, mode: 'insensitive' as const } }),
      ...(query.uploadedBy === undefined ? {} : { uploadedBy: query.uploadedBy }),
      ...(query.uploadedFrom === undefined && query.uploadedTo === undefined
        ? {}
        : {
            uploadedAt: {
              ...(query.uploadedFrom === undefined ? {} : { gte: query.uploadedFrom }),
              ...(query.uploadedTo === undefined ? {} : { lte: query.uploadedTo })
            }
          })
    };
    const [rows, total] = await Promise.all([
      this.dataSource.media.findMany({
        where,
        orderBy: { uploadedAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize
      }),
      this.dataSource.media.count({ where })
    ]);
    return { items: rows.map(toStoredMedia), total };
  }

  async findById(mediaId: string): Promise<StoredMedia | null> {
    const row = await this.dataSource.media.findFirst({ where: { id: mediaId, deletedAt: null } });
    return row === null ? null : toStoredMedia(row);
  }

  async updateMetadata(mediaId: string, metadata: { altText: string; caption: string }): Promise<StoredMedia> {
    return toStoredMedia(await this.dataSource.media.update({ where: { id: mediaId }, data: metadata }));
  }

  async countContentReferences(mediaId: string): Promise<number> {
    const [direct, embedded] = await Promise.all([
      this.dataSource.content.count({
        where: {
          deletedAt: null,
          OR: [{ featuredImageId: mediaId }, { socialImageId: mediaId }]
        }
      }),
      this.dataSource.contentMediaRef.count({ where: { mediaId, content: { deletedAt: null } } })
    ]);
    return direct + embedded;
  }

  async delete(input: DeleteMediaPersistenceInput): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      const deleted = await transaction.media.updateMany({
        where: { id: input.mediaId, deletedAt: null },
        data: { deletedAt: input.deletedAt }
      });
      if (deleted.count !== 1) throw new MediaFinalizeConflictError();
      await transaction.auditEvent.create({
        data: {
          id: input.audit.id,
          actorId: input.audit.actorId,
          actorIp: input.audit.actorIp,
          action: input.audit.action,
          targetType: input.audit.targetType,
          targetId: input.audit.targetId,
          summary: input.audit.summary,
          createdAt: input.audit.occurredAt
        }
      });
    });
  }
}

function toStoredMedia(row: MediaRow): StoredMedia {
  const variants = isVariants(row.variants) ? row.variants : {};
  return {
    id: row.id,
    storageKey: row.storageKey,
    filename: row.filename,
    mimeType: row.mimeType,
    sizeBytes: Number(row.sizeBytes),
    ...(row.width === null ? {} : { width: row.width }),
    ...(row.height === null ? {} : { height: row.height }),
    altText: row.altText,
    caption: row.caption,
    uploadedBy: row.uploadedBy,
    uploadedAt: row.uploadedAt,
    variants
  };
}

function isVariants(value: unknown): value is StoredMedia['variants'] {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
