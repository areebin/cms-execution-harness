import { describe, expect, it } from 'vitest';

import {
  Content,
  ContentNotEditableError,
  InvalidContentTransitionError,
  PublishRequirementsError
} from '../../../src/modules/content/domain/content.js';
import { ContentStatus, ContentType } from '../../../src/modules/content/domain/content-types.js';
import { InvalidRichTextBodyError, RichTextBody } from '../../../src/modules/content/domain/rich-text-body.js';
import { InvalidSeoMetadataError, SeoMetadata } from '../../../src/modules/content/domain/seo-metadata.js';
import { InvalidSlugError, Slug } from '../../../src/modules/content/domain/slug.js';

const publishedAt = new Date('2026-06-17T00:00:00.000Z');

describe('Content lifecycle', () => {
  it('allows a draft to be saved with only a title', () => {
    const draft = Content.createDraft({
      id: 'content-1',
      type: ContentType.Article,
      title: 'First Article',
      authorId: 'author-1'
    });

    expect(draft.status).toBe(ContentStatus.Draft);
    expect(draft.title).toBe('First Article');
    expect(draft.body).toBeNull();
    expect(draft.seo).toBeNull();
    expect(draft.slug.value).toBe('first-article');
  });

  it('requires a non-empty title for new draft content', () => {
    expect(() =>
      Content.createDraft({
        id: 'content-empty-title',
        type: ContentType.Article,
        title: '   ',
        authorId: 'author-1'
      })
    ).toThrow('Content title is required');
  });

  it('rejects invalid slugs and normalizes safe slugs without framework code', () => {
    expect(Slug.create('  Launch Notes 2026  ').value).toBe('launch-notes-2026');
    expect(Object.isFrozen(Slug.create('immutable-slug'))).toBe(true);
    expect(() => Slug.create('bad/slug')).toThrow(InvalidSlugError);
  });

  it('trims rich text bodies and rejects empty bodies', () => {
    const body = RichTextBody.create('  <p>Useful body</p>  ');

    expect(body.value).toBe('<p>Useful body</p>');
    expect(Object.isFrozen(body)).toBe(true);
    expect(() => RichTextBody.create('   ')).toThrow(InvalidRichTextBodyError);
  });

  it('rejects SEO descriptions over 160 characters', () => {
    const seo = SeoMetadata.create({
      title: ' Search title ',
      description: ' Search description '
    });

    expect(seo.title).toBe('Search title');
    expect(seo.description).toBe('Search description');
    expect(Object.isFrozen(seo)).toBe(true);
    expect(() =>
      SeoMetadata.create({
        title: 'Search title',
        description: 'a'.repeat(161)
      })
    ).toThrow(InvalidSeoMetadataError);
    expect(() =>
      SeoMetadata.create({
        title: 'a'.repeat(71),
        description: 'Search description'
      })
    ).toThrow('SEO title must be 70 characters or fewer');
  });

  it('rejects publishing when required fields are missing', () => {
    const draft = Content.createDraft({
      id: 'content-2',
      type: ContentType.Article,
      title: 'Incomplete Article',
      authorId: 'author-1'
    });

    draft.submitForReview();

    expect(() => draft.publish(publishedAt)).toThrow(PublishRequirementsError);
  });

  it('rejects publishing when SEO description is blank', () => {
    const content = Content.createDraft({
      id: 'content-blank-seo',
      type: ContentType.Article,
      title: 'Article With Blank SEO',
      authorId: 'author-1',
      body: RichTextBody.create('<p>Useful content.</p>'),
      seo: SeoMetadata.create({
        title: 'Article With Blank SEO',
        description: '   '
      })
    });

    content.submitForReview();

    expect(() => content.publish(publishedAt)).toThrow('Cannot publish content: missing seo description');
  });

  it('publishes valid in-review content and raises a domain event', () => {
    const content = Content.createDraft({
      id: 'content-3',
      type: ContentType.Page,
      title: 'About Us',
      authorId: 'author-1',
      body: RichTextBody.create('<p>Useful page content.</p>'),
      seo: SeoMetadata.create({
        title: 'About Us',
        description: 'Learn about the team and our work.'
      })
    });

    content.submitForReview();
    content.publish(publishedAt);

    expect(content.status).toBe(ContentStatus.Published);
    expect(content.publishedAt).toEqual(publishedAt);
    expect(content.pullDomainEvents()).toEqual([
      {
        type: 'ContentPublished',
        contentId: 'content-3',
        occurredAt: publishedAt
      }
    ]);
    expect(content.pullDomainEvents()).toEqual([]);
  });

  it('rejects invalid transitions deterministically', () => {
    const draft = Content.createDraft({
      id: 'content-4',
      type: ContentType.Article,
      title: 'Draft Article',
      authorId: 'author-1'
    });

    expect(() => draft.archive()).toThrow(InvalidContentTransitionError);
    expect(() => draft.archive()).toThrow('Cannot transition content from draft to archived');
    expect(() => draft.publish(publishedAt)).toThrow('Cannot transition content from draft to published');
  });

  it('allows published content to be unpublished and then archived', () => {
    const content = Content.createDraft({
      id: 'content-5',
      type: ContentType.Article,
      title: 'Lifecycle Article',
      authorId: 'author-1',
      body: RichTextBody.create('<p>Useful article content.</p>'),
      seo: SeoMetadata.create({
        title: 'Lifecycle Article',
        description: 'Useful article summary.'
      })
    });

    content.submitForReview();
    content.publish(publishedAt);
    content.unpublish();
    content.archive();

    expect(content.status).toBe(ContentStatus.Archived);
  });

  it('rehydrates and edits a persisted draft without changing identity or status', () => {
    const draft = Content.rehydrate({
      id: 'content-6',
      type: ContentType.Article,
      title: 'Original title',
      authorId: 'author-1',
      slug: Slug.create('original-title'),
      body: null,
      seo: null,
      status: ContentStatus.Draft,
      publishedAt: null
    });

    draft.editDraft({
      title: ' Revised title ',
      slug: Slug.create('revised-title'),
      body: RichTextBody.create('<p>Revised body.</p>'),
      seo: SeoMetadata.create({ title: 'Revised title', description: 'Revised summary.' })
    });

    expect(draft).toMatchObject({
      id: 'content-6',
      authorId: 'author-1',
      title: 'Revised title',
      status: ContentStatus.Draft
    });
    expect(draft.slug.value).toBe('revised-title');
    expect(draft.body?.value).toBe('<p>Revised body.</p>');
    expect(draft.seo?.description).toBe('Revised summary.');
  });

  it('rejects edits to content that is no longer a draft', () => {
    const content = Content.rehydrate({
      id: 'content-7',
      type: ContentType.Page,
      title: 'Published page',
      authorId: 'author-1',
      slug: Slug.create('published-page'),
      body: RichTextBody.create('<p>Published.</p>'),
      seo: SeoMetadata.create({ title: 'Published page', description: 'Published summary.' }),
      status: ContentStatus.Published,
      publishedAt
    });

    expect(() =>
      content.editDraft({
        title: 'Changed',
        slug: Slug.create('changed'),
        body: null,
        seo: null
      })
    ).toThrow(ContentNotEditableError);
  });

  it('rejects an empty title when editing a draft', () => {
    const draft = Content.rehydrate({
      id: 'content-8',
      type: ContentType.Article,
      title: 'Original',
      authorId: 'author-1',
      slug: Slug.create('original'),
      body: null,
      seo: null,
      status: ContentStatus.Draft,
      publishedAt: null
    });

    expect(() =>
      draft.editDraft({ title: '   ', slug: Slug.create('original'), body: null, seo: null })
    ).toThrow('Content title is required');
  });

  it('supports review rejection, reopening unpublished content, and valid future scheduling', () => {
    const content = Content.createDraft({
      id: 'content-9', type: ContentType.Article, title: 'Scheduled', authorId: 'author-1',
      body: RichTextBody.create('<p>Ready.</p>'),
      seo: SeoMetadata.create({ title: 'Scheduled', description: 'Ready to publish.' })
    });
    content.submitForReview();
    expect(() => content.validateSchedule(
      new Date('2026-06-21T00:00:00.000Z'), new Date('2026-06-20T00:00:00.000Z')
    )).not.toThrow();
    content.rejectReview();
    expect(content.status).toBe(ContentStatus.Draft);

    content.submitForReview();
    content.publish(publishedAt);
    content.unpublish();
    content.reopenDraft();
    expect(content.status).toBe(ContentStatus.Draft);
  });
});
