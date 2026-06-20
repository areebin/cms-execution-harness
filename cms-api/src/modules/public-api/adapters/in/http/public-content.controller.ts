import { createHash } from 'node:crypto';
import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  Inject,
  NotFoundException,
  Param,
  Query,
  Res,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type { ListPublishedContent } from '../../../application/ports/in/list-published-content.port.js';
import type { GetPublishedContentBySlug } from '../../../application/ports/in/get-published-content-by-slug.port.js';
import type { PublicContentDto } from '../../../application/public-content.dto.js';
import { PublicContentNotFoundError } from '../../../application/use-cases/get-published-content-by-slug.use-case.js';
import {
  ApiKeyVerificationError,
  type ApiKeyVerifier
} from '../../../../../shared/auth/api-key-verifier.port.js';

export const LIST_PUBLIC_CONTENT_PORT = Symbol('LIST_PUBLIC_CONTENT_PORT');
export const GET_PUBLIC_CONTENT_PORT = Symbol('GET_PUBLIC_CONTENT_PORT');
export const PUBLIC_API_KEY_VERIFIER = Symbol('PUBLIC_API_KEY_VERIFIER');

type ResponseHeaders = { setHeader(name: string, value: string): void };
type PublicListResponse = {
  data: PublicContentDto[];
  pagination: { page: number; page_size: number; total: number; total_pages: number };
};
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25)
});

@Controller('api/v1')
export class PublicContentController {
  constructor(
    @Inject(LIST_PUBLIC_CONTENT_PORT) private readonly listContent: ListPublishedContent,
    @Inject(GET_PUBLIC_CONTENT_PORT) private readonly getContent: GetPublishedContentBySlug,
    @Inject(PUBLIC_API_KEY_VERIFIER) private readonly apiKeyVerifier: ApiKeyVerifier
  ) {}

  @Get('articles')
  listArticles(
    @Headers('x-api-key') apiKey: string | undefined,
    @Query('page') page: string | undefined,
    @Query('page_size') pageSize: string | undefined,
    @Res({ passthrough: true }) response: ResponseHeaders
  ): Promise<PublicListResponse> {
    return this.list('article', apiKey, page, pageSize, response);
  }

  @Get('pages')
  listPages(
    @Headers('x-api-key') apiKey: string | undefined,
    @Query('page') page: string | undefined,
    @Query('page_size') pageSize: string | undefined,
    @Res({ passthrough: true }) response: ResponseHeaders
  ): Promise<PublicListResponse> {
    return this.list('page', apiKey, page, pageSize, response);
  }

  @Get('articles/:slug')
  getArticle(
    @Param('slug') slug: string,
    @Headers('x-api-key') apiKey: string | undefined,
    @Res({ passthrough: true }) response: ResponseHeaders
  ): Promise<PublicContentDto> {
    return this.get('article', slug, apiKey, response);
  }

  @Get('pages/:slug')
  getPage(
    @Param('slug') slug: string,
    @Headers('x-api-key') apiKey: string | undefined,
    @Res({ passthrough: true }) response: ResponseHeaders
  ): Promise<PublicContentDto> {
    return this.get('page', slug, apiKey, response);
  }

  private async list(
    type: 'article' | 'page',
    apiKey: string | undefined,
    page: string | undefined,
    pageSize: string | undefined,
    response: ResponseHeaders
  ): Promise<PublicListResponse> {
    await this.authenticate(apiKey);
    const parsed = paginationSchema.safeParse({ page, pageSize });
    if (!parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_pagination', message: 'Pagination is invalid' }
      });
    }
    const result = await this.listContent.execute({ type, ...parsed.data });
    const body = {
      data: result.data,
      pagination: {
        page: result.pagination.page,
        page_size: result.pagination.pageSize,
        total: result.pagination.total,
        total_pages: result.pagination.totalPages
      }
    };
    this.setCacheHeaders(response, body, latestPublishedAt(result.data));
    return body;
  }

  private async get(
    type: 'article' | 'page',
    slug: string,
    apiKey: string | undefined,
    response: ResponseHeaders
  ): Promise<PublicContentDto> {
    await this.authenticate(apiKey);
    try {
      const body = await this.getContent.execute({ type, slug });
      this.setCacheHeaders(response, body, body.publishedAt);
      return body;
    } catch (error: unknown) {
      if (error instanceof PublicContentNotFoundError) {
        throw new NotFoundException({
          error: { code: 'not_found', message: 'Published content was not found' }
        });
      }
      throw error;
    }
  }

  private async authenticate(apiKey: string | undefined): Promise<void> {
    if (apiKey === undefined || apiKey.trim().length === 0) throw unauthorized();
    try {
      await this.apiKeyVerifier.verify(apiKey);
    } catch (error: unknown) {
      if (error instanceof ApiKeyVerificationError) throw unauthorized();
      throw error;
    }
  }

  private setCacheHeaders(response: ResponseHeaders, body: unknown, lastModified: Date): void {
    const etag = createHash('sha256').update(JSON.stringify(body)).digest('hex');
    response.setHeader('Cache-Control', 'public, max-age=60');
    response.setHeader('ETag', `"${etag}"`);
    response.setHeader('Last-Modified', lastModified.toUTCString());
  }
}

function latestPublishedAt(content: PublicContentDto[]): Date {
  return content.reduce(
    (latest, item) => item.publishedAt > latest ? item.publishedAt : latest,
    new Date(0)
  );
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'API key is invalid' }
  });
}
