import type {
  ContentLifecycleRepository,
  PersistContentLifecycleInput
} from '../../../application/ports/out/manage-content-lifecycle-dependencies.port.js';
import type { Content } from '../../../domain/content.js';
import type { ContentStatus, ContentType } from '../../../domain/content-types.js';

type ContentReader = { findById(id: string): Promise<{ content: Content; revision: number } | null> };
type PersistedStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
type LifecycleTransaction = {
  content: { updateMany(query: {
    where: { id: string; revision: number };
    data: { status: PersistedStatus; revision: number; scheduledAt: Date | null; deletedAt?: Date };
  }): Promise<{ count: number }> };
  contentVersion: { create(query: { data: {
    id: string; contentId: string; editorId: string; versionNumber: number;
    snapshot: { type: ContentType; title: string; slug: string; body: string | null; seo: {
      title: string; description: string;
    } | null; status: ContentStatus }; createdAt: Date;
  } }): Promise<unknown> };
  auditEvent: { create(query: { data: {
    id: string; actorId: string; actorIp: string; action: string; targetType: string;
    targetId: string; summary: string; createdAt: Date;
  } }): Promise<unknown> };
};
export interface PrismaContentLifecycleDataSource {
  $transaction(work: (transaction: LifecycleTransaction) => Promise<void>): Promise<void>;
}

const persistedStatus: Record<ContentStatus, PersistedStatus> = {
  draft: 'DRAFT', in_review: 'IN_REVIEW', published: 'PUBLISHED',
  unpublished: 'UNPUBLISHED', archived: 'ARCHIVED'
};

export class ContentLifecycleRevisionConflictError extends Error {}

export class PrismaContentLifecycleRepository implements ContentLifecycleRepository {
  constructor(private readonly reader: ContentReader, private readonly dataSource: PrismaContentLifecycleDataSource) {}

  findById(contentId: string) {
    return this.reader.findById(contentId);
  }

  async persist(input: PersistContentLifecycleInput): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      const changed = await transaction.content.updateMany({
        where: { id: input.content.id, revision: input.expectedRevision },
        data: {
          status: persistedStatus[input.content.status],
          revision: input.nextRevision,
          scheduledAt: input.action === 'schedule' ? input.scheduledAt as Date : null,
          ...(input.action === 'delete' ? { deletedAt: input.audit.occurredAt } : {})
        }
      });
      if (changed.count !== 1) throw new ContentLifecycleRevisionConflictError();
      await transaction.contentVersion.create({ data: {
        id: input.version.id, contentId: input.content.id, editorId: input.version.editorId,
        versionNumber: input.version.versionNumber,
        snapshot: {
          type: input.content.type, title: input.content.title, slug: input.content.slug.value,
          body: input.content.body?.value ?? null,
          seo: input.content.seo === null ? null : {
            title: input.content.seo.title, description: input.content.seo.description
          },
          status: input.content.status
        },
        createdAt: input.version.createdAt
      } });
      await transaction.auditEvent.create({ data: {
        id: input.audit.id, actorId: input.audit.actorId, actorIp: input.audit.actorIp,
        action: input.audit.action, targetType: input.audit.targetType, targetId: input.audit.targetId,
        summary: input.audit.summary, createdAt: input.audit.occurredAt
      } });
    });
  }
}
