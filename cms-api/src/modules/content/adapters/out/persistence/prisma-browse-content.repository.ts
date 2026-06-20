import type {
  BrowseContentQuery,
  BrowseContentRepository,
  ContentDetails,
  ContentSummary,
  ContentVersionSummary
} from '../../../application/ports/out/browse-content-dependencies.port.js';

type PersistedType = 'ARTICLE' | 'PAGE';
type PersistedStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
type SummaryRow = Omit<ContentSummary, 'type' | 'status'> & { type: PersistedType; status: PersistedStatus };
type DetailsRow = SummaryRow & {
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  featuredImageId: string | null;
  socialImageId: string | null;
};
type ContentWhere = {
  deletedAt: null;
  title?: { contains: string; mode: 'insensitive' };
  status?: PersistedStatus;
  type?: PersistedType;
  authorId?: string;
  createdAt?: { gte?: Date; lte?: Date };
};

export interface PrismaBrowseContentDataSource {
  content: {
    findMany(query: { where: ContentWhere; orderBy: { updatedAt: 'desc' }; skip: number; take: number }): Promise<SummaryRow[]>;
    count(query: { where: ContentWhere }): Promise<number>;
    findFirst(query: { where: { id: string; deletedAt: null } }): Promise<DetailsRow | null>;
  };
  contentVersion: {
    findMany(query: {
      where: { contentId: string };
      orderBy: { versionNumber: 'desc' };
      select: { versionNumber: true; editorId: true; snapshot: true; createdAt: true };
    }): Promise<ContentVersionSummary[]>;
  };
}

const statusToPersisted: Record<ContentSummary['status'], PersistedStatus> = {
  draft: 'DRAFT', in_review: 'IN_REVIEW', published: 'PUBLISHED',
  unpublished: 'UNPUBLISHED', archived: 'ARCHIVED'
};
const statusFromPersisted: Record<PersistedStatus, ContentSummary['status']> = {
  DRAFT: 'draft', IN_REVIEW: 'in_review', PUBLISHED: 'published',
  UNPUBLISHED: 'unpublished', ARCHIVED: 'archived'
};

export class PrismaBrowseContentRepository implements BrowseContentRepository {
  constructor(private readonly dataSource: PrismaBrowseContentDataSource) {}

  async list(query: BrowseContentQuery): Promise<{ items: ContentSummary[]; total: number }> {
    const where: ContentWhere = {
      deletedAt: null,
      ...(query.search === undefined ? {} : { title: { contains: query.search, mode: 'insensitive' as const } }),
      ...(query.status === undefined ? {} : { status: statusToPersisted[query.status] }),
      ...(query.type === undefined ? {} : { type: query.type === 'article' ? 'ARTICLE' as const : 'PAGE' as const }),
      ...(query.authorId === undefined ? {} : { authorId: query.authorId }),
      ...(query.createdFrom === undefined && query.createdTo === undefined ? {} : { createdAt: {
        ...(query.createdFrom === undefined ? {} : { gte: query.createdFrom }),
        ...(query.createdTo === undefined ? {} : { lte: query.createdTo })
      } })
    };
    const [rows, total] = await Promise.all([
      this.dataSource.content.findMany({
        where, orderBy: { updatedAt: 'desc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize
      }),
      this.dataSource.content.count({ where })
    ]);
    return { items: rows.map(toSummary), total };
  }

  async findById(contentId: string): Promise<ContentDetails | null> {
    const row = await this.dataSource.content.findFirst({ where: { id: contentId, deletedAt: null } });
    return row === null ? null : {
      ...toSummary(row),
      body: row.body ?? '',
      seoTitle: row.seoTitle ?? '',
      seoDescription: row.seoDescription ?? '',
      featuredImageId: row.featuredImageId,
      socialImageId: row.socialImageId
    };
  }

  listVersions(contentId: string): Promise<ContentVersionSummary[]> {
    return this.dataSource.contentVersion.findMany({
      where: { contentId }, orderBy: { versionNumber: 'desc' },
      select: { versionNumber: true, editorId: true, snapshot: true, createdAt: true }
    });
  }
}

function toSummary(row: SummaryRow): ContentSummary {
  return {
    ...row,
    type: row.type === 'ARTICLE' ? 'article' : 'page',
    status: statusFromPersisted[row.status]
  };
}
