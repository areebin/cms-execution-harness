import {
  BadRequestException, Controller, ForbiddenException, Get, Headers, Inject,
  NotFoundException, Param, Query, UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type { BrowseContentUseCase } from '../../../application/use-cases/browse-content.use-case.js';
import {
  ContentBrowseActorError,
  ContentBrowseForbiddenError,
  ContentBrowseNotFoundError
} from '../../../application/use-cases/browse-content.use-case.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const BROWSE_CONTENT_PORT = Symbol('BROWSE_CONTENT_PORT');
export const BROWSE_CONTENT_TOKEN_VERIFIER = Symbol('BROWSE_CONTENT_TOKEN_VERIFIER');
type BrowsePort = Pick<BrowseContentUseCase, 'list' | 'get' | 'versions'>;
const statusSchema = z.enum(['draft', 'in_review', 'published', 'unpublished', 'archived']);
const typeSchema = z.enum(['article', 'page']);

@Controller('api/admin/content')
export class BrowseContentController {
  constructor(
    @Inject(BROWSE_CONTENT_PORT) private readonly browse: BrowsePort,
    @Inject(BROWSE_CONTENT_TOKEN_VERIFIER) private readonly verifier: AccessTokenVerifier
  ) {}

  @Get()
  async list(
    @Headers('authorization') authorization: string | undefined,
    @Query('search') search?: string,
    @Query('status') statusValue?: string,
    @Query('type') typeValue?: string,
    @Query('authorId') authorId?: string,
    @Query('createdFrom') createdFromValue?: string,
    @Query('createdTo') createdToValue?: string,
    @Query('page') pageValue?: string,
    @Query('pageSize') pageSizeValue?: string
  ) {
    const actorId = await this.authenticate(authorization);
    const status = optionalEnum(statusSchema, statusValue);
    const type = optionalEnum(typeSchema, typeValue);
    return this.map(() => this.browse.list({
      actorId,
      ...(search === undefined ? {} : { search }),
      ...(status === undefined ? {} : { status }),
      ...(type === undefined ? {} : { type }),
      ...(authorId === undefined ? {} : { authorId }),
      ...(createdFromValue === undefined ? {} : { createdFrom: parseDate(createdFromValue) }),
      ...(createdToValue === undefined ? {} : { createdTo: parseDate(createdToValue) }),
      page: positiveInteger(pageValue, 1),
      pageSize: positiveInteger(pageSizeValue, 25, 100)
    }));
  }

  @Get(':id')
  async get(@Param('id') contentId: string, @Headers('authorization') authorization: string | undefined) {
    const actorId = await this.authenticate(authorization);
    return this.map(() => this.browse.get(actorId, contentId));
  }

  @Get(':id/versions')
  async versions(@Param('id') contentId: string, @Headers('authorization') authorization: string | undefined) {
    const actorId = await this.authenticate(authorization);
    return this.map(() => this.browse.versions(actorId, contentId));
  }

  private async authenticate(authorization: string | undefined): Promise<string> {
    const match = /^Bearer\s+(\S+)$/iu.exec(authorization ?? '');
    if (!match?.[1]) throw unauthorized();
    try {
      return (await this.verifier.verifyAccessToken(match[1])).userId;
    } catch (error: unknown) {
      if (error instanceof AccessTokenVerificationError) throw unauthorized();
      throw error;
    }
  }

  private async map<T>(operation: () => Promise<T>): Promise<T> {
    try { return await operation(); } catch (error: unknown) {
      if (error instanceof ContentBrowseActorError) throw unauthorized();
      if (error instanceof ContentBrowseForbiddenError) {
        throw new ForbiddenException({ error: { code: 'forbidden', message: 'Not authorized to read this content' } });
      }
      if (error instanceof ContentBrowseNotFoundError) {
        throw new NotFoundException({ error: { code: 'content_not_found', message: 'Content was not found' } });
      }
      throw error;
    }
  }
}

function optionalEnum<T extends string>(schema: z.ZodEnum<Record<T, T>>, value: string | undefined): T | undefined {
  if (value === undefined) return undefined;
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw invalidRequest();
  return parsed.data;
}

function parseDate(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw invalidRequest();
  return date;
}

function positiveInteger(value: string | undefined, fallback: number, maximum?: number): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || (maximum !== undefined && parsed > maximum)) throw invalidRequest();
  return parsed;
}

function invalidRequest(): BadRequestException {
  return new BadRequestException({ error: { code: 'invalid_request', message: 'Content query is invalid' } });
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({ error: { code: 'authentication_failed', message: 'Access token is invalid' } });
}
