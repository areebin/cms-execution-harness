import { ContentStatus, ContentType } from '../../../domain/content-types.js';
import { Content } from '../../../domain/content.js';
import { RichTextBody } from '../../../domain/rich-text-body.js';
import { SeoMetadata } from '../../../domain/seo-metadata.js';
import { Slug } from '../../../domain/slug.js';
import type {
  EditableContentRecord,
  PersistDraftUpdateInput,
  UpdateDraftRepository
} from '../../../application/ports/out/update-draft-dependencies.port.js';
import {
  UpdateDraftRevisionConflictError,
  UpdateDraftSlugConflictError
} from '../../../application/use-cases/update-draft.use-case.js';

type PersistedType = 'ARTICLE' | 'PAGE';
type PersistedStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';

type PersistedEditableContent = {
  id: string;
  type: PersistedType;
  title: string;
  slug: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  authorId: string;
  status: PersistedStatus;
  publishedAt: Date | null;
  revision: number;
};

type UpdateTransaction = {
  content: {
    updateMany(query: {
      where: { id: string; revision: number };
      data: {
        title: string;
        slug: string;
        body: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        revision: number;
      };
    }): Promise<{ count: number }>;
  };
  contentVersion: {
    create(query: {
      data: {
        id: string;
        contentId: string;
        editorId: string;
        versionNumber: number;
        snapshot: {
          type: ContentType;
          title: string;
          slug: string;
          body: string | null;
          seo: { title: string; description: string } | null;
          status: ContentStatus;
        };
        createdAt: Date;
      };
    }): Promise<unknown>;
  };
  auditEvent: {
    create(query: {
      data: {
        id: string;
        actorId: string;
        actorIp: string;
        action: string;
        targetType: string;
        targetId: string;
        summary: string;
        createdAt: Date;
      };
    }): Promise<unknown>;
  };
};

export interface PrismaUpdateDraftDataSource {
  content: {
    findUnique(query: { where: { id: string } }): Promise<PersistedEditableContent | null>;
    findFirst(query: {
      where: { type: PersistedType; slug: string; id: { not: string } };
      select: { id: true };
    }): Promise<{ id: string } | null>;
  };
  $transaction(work: (transaction: UpdateTransaction) => Promise<void>): Promise<void>;
}

const statusByPersistedValue: Record<PersistedStatus, ContentStatus> = {
  DRAFT: ContentStatus.Draft,
  IN_REVIEW: ContentStatus.InReview,
  PUBLISHED: ContentStatus.Published,
  UNPUBLISHED: ContentStatus.Unpublished,
  ARCHIVED: ContentStatus.Archived
};

export class PrismaUpdateDraftRepository implements UpdateDraftRepository {
  constructor(private readonly dataSource: PrismaUpdateDraftDataSource) {}

  async findById(id: string): Promise<EditableContentRecord | null> {
    const record = await this.dataSource.content.findUnique({ where: { id } });
    if (record === null) {
      return null;
    }
    return {
      content: Content.rehydrate({
        id: record.id,
        type: fromPersistedType(record.type),
        title: record.title,
        authorId: record.authorId,
        slug: Slug.create(record.slug),
        body: record.body === null ? null : RichTextBody.create(record.body),
        seo:
          record.seoTitle === null && record.seoDescription === null
            ? null
            : SeoMetadata.create({
                title: record.seoTitle ?? '',
                description: record.seoDescription ?? ''
              }),
        status: statusByPersistedValue[record.status],
        publishedAt: record.publishedAt
      }),
      revision: record.revision
    };
  }

  async slugExistsExcluding(type: ContentType, slug: string, contentId: string): Promise<boolean> {
    const record = await this.dataSource.content.findFirst({
      where: { type: toPersistedType(type), slug, id: { not: contentId } },
      select: { id: true }
    });
    return record !== null;
  }

  async persistUpdate(input: PersistDraftUpdateInput): Promise<void> {
    try {
      await this.dataSource.$transaction(async (transaction) => {
        const claimed = await transaction.content.updateMany({
          where: { id: input.content.id, revision: input.expectedRevision },
          data: {
            title: input.content.title,
            slug: input.content.slug.value,
            body: input.content.body?.value ?? null,
            seoTitle: input.content.seo?.title ?? null,
            seoDescription: input.content.seo?.description ?? null,
            revision: input.nextRevision
          }
        });
        if (claimed.count !== 1) {
          throw new UpdateDraftRevisionConflictError();
        }
        await transaction.contentVersion.create({
          data: {
            id: input.version.id,
            contentId: input.content.id,
            editorId: input.version.editorId,
            versionNumber: input.version.versionNumber,
            snapshot: {
              type: input.content.type,
              title: input.content.title,
              slug: input.content.slug.value,
              body: input.content.body?.value ?? null,
              seo:
                input.content.seo === null
                  ? null
                  : {
                      title: input.content.seo.title,
                      description: input.content.seo.description
                    },
              status: input.content.status
            },
            createdAt: input.version.createdAt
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
      });
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new UpdateDraftSlugConflictError();
      }
      throw error;
    }
  }
}

function toPersistedType(type: ContentType): PersistedType {
  return type === ContentType.Article ? 'ARTICLE' : 'PAGE';
}

function fromPersistedType(type: PersistedType): ContentType {
  return type === 'ARTICLE' ? ContentType.Article : ContentType.Page;
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
