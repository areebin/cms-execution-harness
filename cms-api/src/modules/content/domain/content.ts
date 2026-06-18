import { ContentStatus } from './content-types.js';
import type { ContentType } from './content-types.js';
import type { RichTextBody } from './rich-text-body.js';
import type { SeoMetadata } from './seo-metadata.js';
import { Slug } from './slug.js';

export type ContentPublishedEvent = {
  type: 'ContentPublished';
  contentId: string;
  occurredAt: Date;
};

export type ContentDomainEvent = ContentPublishedEvent;

export class InvalidContentTransitionError extends Error {
  constructor(from: ContentStatus, to: ContentStatus) {
    super(`Cannot transition content from ${from} to ${to}`);
    this.name = 'InvalidContentTransitionError';
  }
}

export class PublishRequirementsError extends Error {
  constructor(public readonly missingRequirements: readonly string[]) {
    super(`Cannot publish content: missing ${missingRequirements.join(', ')}`);
    this.name = 'PublishRequirementsError';
  }
}

type CreateDraftInput = {
  id: string;
  type: ContentType;
  title: string;
  authorId: string;
  slug?: Slug;
  body?: RichTextBody;
  seo?: SeoMetadata;
};

export class Content {
  private readonly events: ContentDomainEvent[] = [];

  private constructor(
    public readonly id: string,
    public readonly type: ContentType,
    public readonly title: string,
    public readonly authorId: string,
    public readonly slug: Slug,
    public readonly body: RichTextBody | null,
    public readonly seo: SeoMetadata | null,
    private currentStatus: ContentStatus,
    private currentPublishedAt: Date | null
  ) {}

  static createDraft(input: CreateDraftInput): Content {
    const title = input.title.trim();

    if (title.length === 0) {
      throw new Error('Content title is required');
    }

    return new Content(
      input.id,
      input.type,
      title,
      input.authorId,
      input.slug ?? Slug.create(title),
      input.body ?? null,
      input.seo ?? null,
      ContentStatus.Draft,
      null
    );
  }

  get status(): ContentStatus {
    return this.currentStatus;
  }

  get publishedAt(): Date | null {
    return this.currentPublishedAt;
  }

  submitForReview(): void {
    this.transitionTo(ContentStatus.InReview);
  }

  publish(occurredAt: Date): void {
    this.assertCanTransitionTo(ContentStatus.Published);
    this.assertPublishRequirementsMet();

    this.currentStatus = ContentStatus.Published;
    this.currentPublishedAt = occurredAt;
    this.events.push({
      type: 'ContentPublished',
      contentId: this.id,
      occurredAt
    });
  }

  unpublish(): void {
    this.transitionTo(ContentStatus.Unpublished);
  }

  archive(): void {
    this.transitionTo(ContentStatus.Archived);
  }

  pullDomainEvents(): ContentDomainEvent[] {
    return this.events.splice(0);
  }

  private transitionTo(nextStatus: ContentStatus): void {
    this.assertCanTransitionTo(nextStatus);
    this.currentStatus = nextStatus;
  }

  private assertCanTransitionTo(nextStatus: ContentStatus): void {
    if (!this.canTransitionTo(nextStatus)) {
      throw new InvalidContentTransitionError(this.currentStatus, nextStatus);
    }
  }

  private canTransitionTo(nextStatus: ContentStatus): boolean {
    return (
      (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview) ||
      (this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft) ||
      (this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published) ||
      (this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished) ||
      (this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Draft) ||
      (this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Archived)
    );
  }

  private assertPublishRequirementsMet(): void {
    const missing = [
      this.body === null ? 'body' : null,
      this.seo === null || this.seo.description.trim().length === 0 ? 'seo description' : null
    ].filter((requirement): requirement is string => requirement !== null);

    if (missing.length > 0) {
      throw new PublishRequirementsError(missing);
    }
  }
}
