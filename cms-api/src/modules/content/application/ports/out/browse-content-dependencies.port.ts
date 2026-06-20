export type ContentSummary = {
  id: string;
  type: 'article' | 'page';
  title: string;
  slug: string;
  status: 'draft' | 'in_review' | 'published' | 'unpublished' | 'archived';
  authorId: string;
  revision: number;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ContentDetails = ContentSummary & {
  body: string;
  seoTitle: string;
  seoDescription: string;
  featuredImageId: string | null;
  socialImageId: string | null;
};

export type ContentVersionSummary = {
  versionNumber: number;
  editorId: string;
  snapshot: unknown;
  createdAt: Date;
};

export type BrowseContentQuery = {
  search?: string;
  status?: ContentSummary['status'];
  type?: ContentSummary['type'];
  authorId?: string;
  createdFrom?: Date;
  createdTo?: Date;
  page: number;
  pageSize: number;
};

export interface BrowseContentRepository {
  list(query: BrowseContentQuery): Promise<{ items: ContentSummary[]; total: number }>;
  findById(contentId: string): Promise<ContentDetails | null>;
  listVersions(contentId: string): Promise<ContentVersionSummary[]>;
}

export interface ContentBrowseActorRepository {
  findById(actorId: string): Promise<{ id: string; role: string; status: string } | null>;
}

export interface ContentBrowseAuthorizer {
  canReadAny(role: string): boolean;
}
