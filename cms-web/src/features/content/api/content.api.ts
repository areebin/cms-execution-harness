import { defer, type Observable } from 'rxjs';

import type {
  AutosaveFormSnapshot,
  AutosaveSaveResult,
  CreateDraftInput,
  CreatedDraft
} from '../types/content.types.js';

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type ContentSummary = {
  id: string; type: 'article' | 'page'; title: string; slug: string;
  status: 'draft' | 'in_review' | 'published' | 'unpublished' | 'archived';
  authorId: string; revision: number; scheduledAt: string | null; publishedAt: string | null;
  createdAt: string; updatedAt: string;
};
export type ContentDetails = ContentSummary & {
  body: string; seoTitle: string; seoDescription: string;
  featuredImageId: string | null; socialImageId: string | null;
};
export type ContentListFilters = { search?: string; status?: ContentSummary['status']; type?: ContentSummary['type'] };

export interface ContentBrowseGateway {
  listContent(accessToken: string, filters?: ContentListFilters): Promise<{ items: ContentSummary[]; total: number }>;
  getContent(accessToken: string, contentId: string): Promise<ContentDetails>;
}

export interface ContentUpdateGateway {
  updateContent(snapshot: AutosaveFormSnapshot): Observable<AutosaveSaveResult>;
}

export interface DraftCreationGateway {
  createDraft(accessToken: string, input: CreateDraftInput): Promise<CreatedDraft>;
}

export interface DraftUpdateGateway {
  updateDraft(
    accessToken: string,
    snapshot: AutosaveFormSnapshot
  ): Observable<AutosaveSaveResult>;
}

export type SubmittedContent = {
  status: 'in_review';
  revision: number;
  submittedAt: Date;
};

export interface ContentSubmissionGateway {
  submitContent(
    accessToken: string,
    contentId: string,
    revision: number
  ): Promise<SubmittedContent>;
}

export type PublishedContent = {
  status: 'published';
  revision: number;
  publishedAt: Date;
};

export interface ContentPublicationGateway {
  publishContent(accessToken: string, contentId: string): Promise<PublishedContent>;
}

export class HttpDraftCreationGateway implements
  DraftCreationGateway,
  DraftUpdateGateway,
  ContentSubmissionGateway,
  ContentPublicationGateway,
  ContentBrowseGateway {
  constructor(private readonly fetcher: FetchLike) {}

  async listContent(accessToken: string, filters: ContentListFilters = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value !== undefined) query.set(key, value);
    query.set('page', '1');
    query.set('pageSize', '25');
    const response = await this.fetcher(`/api/admin/content?${query.toString()}`, {
      headers: { authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) throw new Error('Unable to load content');
    const body: unknown = await response.json();
    if (!isContentList(body)) throw new Error('Content response is invalid');
    return body;
  }

  async getContent(accessToken: string, contentId: string): Promise<ContentDetails> {
    const response = await this.fetcher(`/api/admin/content/${contentId}`, {
      headers: { authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) throw new Error('Unable to load content');
    const body: unknown = await response.json();
    if (!isContentDetails(body)) throw new Error('Content response is invalid');
    return body;
  }

  async createDraft(accessToken: string, input: CreateDraftInput): Promise<CreatedDraft> {
    const response = await this.fetcher('/api/admin/content', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(input)
    });
    if (!response.ok) {
      throw new Error('Unable to create content');
    }

    const body: unknown = await response.json();
    if (!isCreatedDraft(body)) {
      throw new Error('Content response is invalid');
    }
    return body;
  }

  updateDraft(
    accessToken: string,
    snapshot: AutosaveFormSnapshot
  ): Observable<AutosaveSaveResult> {
    return defer(() => this.sendUpdate(accessToken, snapshot));
  }

  async submitContent(
    accessToken: string,
    contentId: string,
    revision: number
  ): Promise<SubmittedContent> {
    const response = await this.fetcher(`/api/admin/content/${contentId}/submit`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({ revision })
    });
    if (!response.ok) {
      throw new Error('Unable to submit content');
    }

    const body: unknown = await response.json();
    if (!isSubmissionResult(body, contentId, revision)) {
      throw new Error('Content submission response is invalid');
    }
    return {
      status: body.status,
      revision: body.revision,
      submittedAt: new Date(body.submittedAt)
    };
  }

  async publishContent(accessToken: string, contentId: string): Promise<PublishedContent> {
    const response = await this.fetcher(`/api/admin/content/${contentId}/publish`, {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) {
      throw new Error('Unable to publish content');
    }

    const body: unknown = await response.json();
    if (!isPublicationResult(body, contentId)) {
      throw new Error('Content publication response is invalid');
    }
    return {
      status: body.status,
      revision: body.revision,
      publishedAt: new Date(body.publishedAt)
    };
  }

  private async sendUpdate(
    accessToken: string,
    snapshot: AutosaveFormSnapshot
  ): Promise<AutosaveSaveResult> {
    const response = await this.fetcher(`/api/admin/content/${snapshot.contentId}`, {
      method: 'PATCH',
      headers: {
        authorization: `Bearer ${accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        revision: snapshot.revision,
        title: snapshot.title,
        slug: snapshot.slug,
        body: snapshot.body,
        seoTitle: snapshot.seoTitle,
        seoDescription: snapshot.seoDescription
      })
    });
    if (!response.ok) {
      throw new Error('Unable to save content');
    }

    const body: unknown = await response.json();
    if (!isUpdateResult(body, snapshot.contentId)) {
      throw new Error('Content save response is invalid');
    }
    return { revision: body.revision, savedAt: new Date(body.savedAt) };
  }
}

function isPublicationResult(
  value: unknown,
  expectedContentId: string
): value is { id: string; status: 'published'; revision: number; publishedAt: string } {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const result = value as Record<string, unknown>;
  return (
    result.id === expectedContentId &&
    result.status === 'published' &&
    typeof result.revision === 'number' &&
    Number.isInteger(result.revision) &&
    result.revision > 1 &&
    typeof result.publishedAt === 'string' &&
    !Number.isNaN(Date.parse(result.publishedAt))
  );
}

function isSubmissionResult(
  value: unknown,
  expectedContentId: string,
  submittedRevision: number
): value is { id: string; status: 'in_review'; revision: number; submittedAt: string } {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const result = value as Record<string, unknown>;
  return (
    result.id === expectedContentId &&
    result.status === 'in_review' &&
    typeof result.revision === 'number' &&
    Number.isInteger(result.revision) &&
    result.revision > submittedRevision &&
    typeof result.submittedAt === 'string' &&
    !Number.isNaN(Date.parse(result.submittedAt))
  );
}

function isCreatedDraft(value: unknown): value is CreatedDraft {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const draft = value as Record<string, unknown>;
  return (
    typeof draft.id === 'string' &&
    (draft.type === 'article' || draft.type === 'page') &&
    typeof draft.title === 'string' &&
    typeof draft.slug === 'string' &&
    draft.status === 'draft' &&
    typeof draft.authorId === 'string' &&
    typeof draft.revision === 'number'
  );
}

function isUpdateResult(
  value: unknown,
  expectedContentId: string
): value is { id: string; revision: number; savedAt: string } {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const result = value as Record<string, unknown>;
  return (
    result.id === expectedContentId &&
    typeof result.revision === 'number' &&
    Number.isInteger(result.revision) &&
    result.revision > 1 &&
    typeof result.savedAt === 'string' &&
    !Number.isNaN(Date.parse(result.savedAt))
  );
}

function isContentList(value: unknown): value is { items: ContentSummary[]; total: number } {
  return isRecord(value) && Array.isArray(value.items) && value.items.every(isContentSummary) &&
    typeof value.total === 'number';
}

function isContentDetails(value: unknown): value is ContentDetails {
  return isContentSummary(value) && 'body' in value && 'seoTitle' in value &&
    'seoDescription' in value && typeof value.body === 'string' &&
    typeof value.seoTitle === 'string' && typeof value.seoDescription === 'string';
}

function isContentSummary(value: unknown): value is ContentSummary {
  return isRecord(value) && typeof value.id === 'string' && typeof value.title === 'string' &&
    typeof value.slug === 'string' && (value.type === 'article' || value.type === 'page') &&
    typeof value.status === 'string' && typeof value.authorId === 'string' &&
    typeof value.revision === 'number' && typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
