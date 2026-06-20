import { ContentType } from '../../../domain/content-types.js';
import type {
  DraftPersistence,
  PersistDraftInput
} from '../../../application/ports/out/create-draft-dependencies.port.js';
import { CreateDraftSlugConflictError } from '../../../application/use-cases/create-draft.use-case.js';

type PersistedContentType = 'ARTICLE' | 'PAGE';

type ContentCreateQuery = {
  data: {
    id: string;
    type: PersistedContentType;
    title: string;
    slug: string;
    body: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    authorId: string;
    status: 'DRAFT';
  };
};

type ContentVersionCreateQuery = {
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
      status: string;
    };
    createdAt: Date;
  };
};

type AuditEventCreateQuery = {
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
};

type PrismaDraftTransaction = {
  content: { create(query: ContentCreateQuery): Promise<unknown> };
  contentVersion: { create(query: ContentVersionCreateQuery): Promise<unknown> };
  auditEvent: { create(query: AuditEventCreateQuery): Promise<unknown> };
};

export interface PrismaDraftDataSource {
  content: {
    findUnique(query: {
      where: { type_slug: { type: PersistedContentType; slug: string } };
      select: { id: true };
    }): Promise<{ id: string } | null>;
  };
  $transaction(work: (transaction: PrismaDraftTransaction) => Promise<void>): Promise<void>;
}

export class PrismaDraftPersistence implements DraftPersistence {
  constructor(private readonly dataSource: PrismaDraftDataSource) {}

  async slugExists(type: ContentType, slug: string): Promise<boolean> {
    const record = await this.dataSource.content.findUnique({
      where: { type_slug: { type: toPersistedType(type), slug } },
      select: { id: true }
    });
    return record !== null;
  }

  async persist(input: PersistDraftInput): Promise<void> {
    try {
      await this.dataSource.$transaction(async (transaction) => {
        const snapshot = {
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
        };

        await transaction.content.create({
          data: {
            id: input.content.id,
            type: toPersistedType(input.content.type),
            title: input.content.title,
            slug: input.content.slug.value,
            body: input.content.body?.value ?? null,
            seoTitle: input.content.seo?.title ?? null,
            seoDescription: input.content.seo?.description ?? null,
            authorId: input.content.authorId,
            status: 'DRAFT'
          }
        });
        await transaction.contentVersion.create({
          data: {
            id: input.version.id,
            contentId: input.content.id,
            editorId: input.version.editorId,
            versionNumber: 1,
            snapshot,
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
        throw new CreateDraftSlugConflictError();
      }
      throw error;
    }
  }
}

function toPersistedType(type: ContentType): PersistedContentType {
  return type === ContentType.Article ? 'ARTICLE' : 'PAGE';
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
