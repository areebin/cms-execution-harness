import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { PublicContentController } from '../../../src/modules/public-api/adapters/in/http/public-content.controller.js';
import { ApiKeyVerificationError } from '../../../src/modules/auth/adapters/out/persistence/prisma-api-key.verifier.js';
import { PublicContentNotFoundError } from '../../../src/modules/public-api/application/use-cases/get-published-content-by-slug.use-case.js';

const publishedAt = new Date('2026-06-19T05:00:00.000Z');
const content = {
  id: 'content-1', type: 'article' as const, slug: 'published-article', title: 'Published Article',
  body: '<p>Public.</p>', seo: { title: 'Search title', description: 'Search description.' }, publishedAt
};

function headers() {
  return { setHeader: vi.fn() };
}

describe('PublicContentController', () => {
  it('authenticates, paginates, and emits cache headers for article lists', async () => {
    const execute = vi.fn().mockResolvedValue({
      data: [content], pagination: { page: 2, pageSize: 10, total: 11, totalPages: 2 }
    });
    const verifier = { verify: vi.fn().mockResolvedValue({ keyId: 'key-id' }) };
    const response = headers();
    const controller = new PublicContentController({ execute }, { execute: vi.fn() }, verifier);

    await expect(controller.listArticles('cms_live_key', '2', '10', response)).resolves.toMatchObject({
      pagination: { page: 2, page_size: 10, total: 11, total_pages: 2 }
    });
    expect(execute).toHaveBeenCalledWith({ type: 'article', page: 2, pageSize: 10 });
    expect(response.setHeader).toHaveBeenCalledWith('Cache-Control', 'public, max-age=60');
    expect(response.setHeader).toHaveBeenCalledWith('Last-Modified', publishedAt.toUTCString());
    expect(response.setHeader).toHaveBeenCalledWith('ETag', expect.stringMatching(/^"[a-f0-9]{64}"$/u));

    execute.mockResolvedValueOnce({
      data: [], pagination: { page: 1, pageSize: 25, total: 0, totalPages: 0 }
    });
    const emptyResponse = headers();
    await controller.listPages('cms_live_key', undefined, undefined, emptyResponse);
    expect(execute).toHaveBeenLastCalledWith({ type: 'page', page: 1, pageSize: 25 });
    expect(emptyResponse.setHeader).toHaveBeenCalledWith(
      'Last-Modified',
      new Date(0).toUTCString()
    );
  });

  it('serves article and page details while mapping hidden content to generic not found', async () => {
    const get = { execute: vi.fn().mockResolvedValue(content) };
    const verifier = { verify: vi.fn().mockResolvedValue({ keyId: 'key-id' }) };
    const response = headers();
    const controller = new PublicContentController({ execute: vi.fn() }, get, verifier);

    await controller.getArticle('published-article', 'key', response);
    await controller.getPage('about', 'key', response);
    expect(get.execute).toHaveBeenNthCalledWith(1, { type: 'article', slug: 'published-article' });
    expect(get.execute).toHaveBeenNthCalledWith(2, { type: 'page', slug: 'about' });

    get.execute.mockRejectedValueOnce(new PublicContentNotFoundError());
    await expect(controller.getArticle('draft', 'key', response)).rejects.toBeInstanceOf(NotFoundException);

    const failure = new Error('repository failed');
    get.execute.mockRejectedValueOnce(failure);
    await expect(controller.getArticle('published-article', 'key', response)).rejects.toBe(failure);
  });

  it('rejects missing/revoked keys and invalid pagination before querying content', async () => {
    const list = { execute: vi.fn() };
    const verifier = { verify: vi.fn().mockRejectedValue(new ApiKeyVerificationError()) };
    const controller = new PublicContentController(list, { execute: vi.fn() }, verifier);

    await expect(controller.listArticles(undefined, undefined, undefined, headers()))
      .rejects.toBeInstanceOf(UnauthorizedException);

    await expect(controller.listArticles('bad-key', undefined, undefined, headers()))
      .rejects.toBeInstanceOf(UnauthorizedException);

    await expect(controller.listArticles('   ', undefined, undefined, headers()))
      .rejects.toBeInstanceOf(UnauthorizedException);

    verifier.verify.mockResolvedValueOnce({ keyId: 'key-id' });
    await expect(controller.listArticles('key', '0', '101', headers()))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(list.execute).not.toHaveBeenCalled();
  });

  it('preserves unexpected API-key verifier failures', async () => {
    const failure = new Error('key store failed');
    const controller = new PublicContentController(
      { execute: vi.fn() },
      { execute: vi.fn() },
      { verify: vi.fn().mockRejectedValue(failure) }
    );

    await expect(controller.listArticles('key', undefined, undefined, headers()))
      .rejects.toBe(failure);
  });
});
