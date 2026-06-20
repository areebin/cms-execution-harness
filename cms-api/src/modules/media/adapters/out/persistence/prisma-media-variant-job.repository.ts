import type { MediaVariant } from '../../../application/ports/out/media-management-dependencies.port.js';
import type {
  MediaVariantJob,
  MediaVariantJobRepository
} from '../../../application/ports/out/media-variant-dependencies.port.js';

type PendingJobRow = {
  id: string;
  mediaId: string;
  status: string;
  media: { storageKey: string; mimeType: string };
};

type VariantJobTransaction = {
  media: {
    update(query: { where: { id: string }; data: { variants: Record<string, MediaVariant> } }): Promise<unknown>;
  };
  mediaVariantJob: {
    update(query: {
      where: { id: string };
      data: { status: 'COMPLETED'; completedAt: Date; lastError: null };
      select: { mediaId: true };
    }): Promise<{ mediaId: string }>;
  };
};

export interface PrismaMediaVariantJobDataSource {
  mediaVariantJob: {
    findFirst(query: {
      where: { status: 'PENDING' };
      orderBy: { createdAt: 'asc' };
      include: { media: { select: { storageKey: true; mimeType: true } } };
    }): Promise<PendingJobRow | null>;
    updateMany(query: {
      where: { id: string; status: 'PENDING' };
      data: { status: 'PROCESSING'; startedAt: Date; attempts: { increment: 1 } };
    }): Promise<{ count: number }>;
    update(query: {
      where: { id: string };
      data: { status: 'FAILED'; completedAt: Date; lastError: string };
    }): Promise<unknown>;
  };
  $transaction<T>(work: (transaction: VariantJobTransaction) => Promise<T>): Promise<T>;
}

export class PrismaMediaVariantJobRepository implements MediaVariantJobRepository {
  constructor(
    private readonly dataSource: PrismaMediaVariantJobDataSource,
    private readonly now: () => Date = () => new Date()
  ) {}

  async claimNext(): Promise<MediaVariantJob | null> {
    const candidate = await this.dataSource.mediaVariantJob.findFirst({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      include: { media: { select: { storageKey: true, mimeType: true } } }
    });
    if (candidate === null) return null;
    const claimed = await this.dataSource.mediaVariantJob.updateMany({
      where: { id: candidate.id, status: 'PENDING' },
      data: { status: 'PROCESSING', startedAt: this.now(), attempts: { increment: 1 } }
    });
    if (claimed.count !== 1) return null;
    return {
      jobId: candidate.id,
      mediaId: candidate.mediaId,
      storageKey: candidate.media.storageKey,
      mimeType: candidate.media.mimeType
    };
  }

  async complete(jobId: string, variants: Record<string, MediaVariant>): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      const job = await transaction.mediaVariantJob.update({
        where: { id: jobId },
        data: { status: 'COMPLETED', completedAt: this.now(), lastError: null },
        select: { mediaId: true }
      });
      await transaction.media.update({ where: { id: job.mediaId }, data: { variants } });
    });
  }

  async fail(jobId: string, reason: string): Promise<void> {
    await this.dataSource.mediaVariantJob.update({
      where: { id: jobId },
      data: { status: 'FAILED', completedAt: this.now(), lastError: reason.slice(0, 2000) }
    });
  }
}
