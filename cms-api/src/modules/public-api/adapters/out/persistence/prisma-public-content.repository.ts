import type {
  PublicContentRecord,
  PublicContentRepository,
  PublicContentType,
  PublicContentVisibilityCriteria
} from '../../../application/ports/out/public-content-repository.port.js';

type PersistedType = 'ARTICLE' | 'PAGE';
type PublicWhere = {
  type?: PersistedType;
  slug?: string;
  status: 'PUBLISHED';
  publishedAt: { lte: Date };
  deletedAt: null;
  body: { not: null };
  seoDescription: { not: null };
};
type PersistedPublicContent = {
  id: string;
  type: PersistedType;
  slug: string;
  title: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
  publishedAt: Date | null;
};
type PublicSelect = {
  id: true; type: true; slug: true; title: true; body: true; seoTitle: true;
  seoDescription: true; status: true; publishedAt: true;
};

export interface PrismaPublicContentDataSource {
  content: {
    findMany(query: {
      where: PublicWhere;
      select: PublicSelect;
      skip: number;
      take: number;
      orderBy: Array<{ publishedAt: 'desc' } | { id: 'desc' }>;
    }): Promise<PersistedPublicContent[]>;
    count(query: { where: PublicWhere }): Promise<number>;
    findFirst(query: {
      where: PublicWhere;
      select: PublicSelect;
    }): Promise<PersistedPublicContent | null>;
  };
}

const publicSelect: PublicSelect = {
  id: true,
  type: true,
  slug: true,
  title: true,
  body: true,
  seoTitle: true,
  seoDescription: true,
  status: true,
  publishedAt: true
};

export class PrismaPublicContentRepository implements PublicContentRepository {
  constructor(private readonly dataSource: PrismaPublicContentDataSource) {}

  async list(
    criteria: PublicContentVisibilityCriteria,
    pagination: { offset: number; limit: number }
  ): Promise<{ records: PublicContentRecord[]; total: number }> {
    const where = toWhere(criteria);
    const [records, total] = await Promise.all([
      this.dataSource.content.findMany({
        where,
        select: publicSelect,
        skip: pagination.offset,
        take: pagination.limit,
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }]
      }),
      this.dataSource.content.count({ where })
    ]);
    return { records: records.map(toRecord), total };
  }

  async findBySlug(
    criteria: PublicContentVisibilityCriteria & { type: PublicContentType; slug: string }
  ): Promise<PublicContentRecord | null> {
    const persisted = await this.dataSource.content.findFirst({
      where: { ...toWhere(criteria), slug: criteria.slug },
      select: publicSelect
    });
    return persisted === null ? null : toRecord(persisted);
  }
}

function toWhere(criteria: PublicContentVisibilityCriteria): PublicWhere {
  return {
    ...(criteria.type === undefined ? {} : { type: toPersistedType(criteria.type) }),
    status: 'PUBLISHED',
    publishedAt: { lte: criteria.publishedAtLte },
    deletedAt: null,
    body: { not: null },
    seoDescription: { not: null }
  };
}

function toRecord(record: PersistedPublicContent): PublicContentRecord {
  if (
    record.status !== 'PUBLISHED' ||
    record.body === null ||
    record.seoDescription === null ||
    record.publishedAt === null
  ) {
    throw new Error('Persisted public content violates publication invariants');
  }
  return {
    id: record.id,
    type: record.type === 'ARTICLE' ? 'article' : 'page',
    slug: record.slug,
    title: record.title,
    body: record.body,
    seoTitle: record.seoTitle ?? record.title,
    seoDescription: record.seoDescription,
    status: 'published',
    publishedAt: record.publishedAt
  };
}

function toPersistedType(type: PublicContentType): PersistedType {
  return type === 'article' ? 'ARTICLE' : 'PAGE';
}
