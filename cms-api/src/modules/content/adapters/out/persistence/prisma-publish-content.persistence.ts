import type {
  ContentRepository,
  PersistContentPublicationInput
} from '../../../application/ports/out/publish-content-dependencies.port.js';
import { PublishContentRevisionConflictError } from '../../../application/use-cases/publish-content.use-case.js';
import type { Content } from '../../../domain/content.js';
import type { ContentStatus, ContentType } from '../../../domain/content-types.js';

type PublishTransaction = {
  content: {
    updateMany(query: {
      where: { id: string; revision: number; status: 'IN_REVIEW' };
      data: { status: 'PUBLISHED'; publishedAt: Date; revision: number };
    }): Promise<{ count: number }>;
  };
  contentVersion: {
    create(query: {
      data: {
        id: string; contentId: string; editorId: string; versionNumber: number;
        snapshot: {
          type: ContentType; title: string; slug: string; body: string | null;
          seo: { title: string; description: string } | null; status: ContentStatus;
        };
        createdAt: Date;
      };
    }): Promise<unknown>;
  };
  auditEvent: {
    create(query: {
      data: {
        id: string; actorId: string; actorIp: string; action: string;
        targetType: string; targetId: string; summary: string; createdAt: Date;
      };
    }): Promise<unknown>;
  };
};

type ContentReader = {
  findById(id: string): Promise<{ content: Content; revision: number } | null>;
};

export interface PrismaPublishContentDataSource {
  $transaction(work: (transaction: PublishTransaction) => Promise<void>): Promise<void>;
}

export class PrismaPublishContentPersistence implements ContentRepository {
  constructor(
    private readonly reader: ContentReader,
    private readonly dataSource: PrismaPublishContentDataSource
  ) {}

  findById(id: string): Promise<{ content: Content; revision: number } | null> {
    return this.reader.findById(id);
  }

  async persistPublication(input: PersistContentPublicationInput): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      const claimed = await transaction.content.updateMany({
        where: { id: input.content.id, revision: input.expectedRevision, status: 'IN_REVIEW' },
        data: {
          status: 'PUBLISHED',
          publishedAt: input.content.publishedAt as Date,
          revision: input.nextRevision
        }
      });
      if (claimed.count !== 1) throw new PublishContentRevisionConflictError();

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
            seo: input.content.seo === null ? null : {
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
  }
}
