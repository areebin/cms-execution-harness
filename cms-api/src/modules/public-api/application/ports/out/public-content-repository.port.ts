export type PublicContentType = 'article' | 'page';

export type PublicContentStatus = 'draft' | 'in_review' | 'published' | 'unpublished' | 'archived';

export type PublicContentRecord = {
  id: string;
  type: PublicContentType;
  slug: string;
  title: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  status: PublicContentStatus;
  publishedAt: Date;
};

export type PublicContentVisibilityCriteria = {
  type?: PublicContentType;
  status: 'published';
  publishedAtLte: Date;
};

export interface PublicContentRepository {
  list(
    criteria: PublicContentVisibilityCriteria,
    pagination: { offset: number; limit: number }
  ): Promise<{ records: PublicContentRecord[]; total: number }>;
  findBySlug(criteria: PublicContentVisibilityCriteria & { type: PublicContentType; slug: string }): Promise<PublicContentRecord | null>;
}

export interface Clock {
  now(): Date;
}
