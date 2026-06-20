import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Headers,
  HttpCode,
  HttpStatus,
  Inject,
  Ip,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type { CreateDraft, CreateDraftResult } from '../../../application/ports/in/create-draft.port.js';
import type { UpdateDraft, UpdateDraftResult } from '../../../application/ports/in/update-draft.port.js';
import {
  CreateDraftActorInactiveError,
  CreateDraftActorNotFoundError,
  CreateDraftForbiddenError,
  CreateDraftSlugConflictError
} from '../../../application/use-cases/create-draft.use-case.js';
import {
  UpdateDraftActorInactiveError,
  UpdateDraftActorNotFoundError,
  UpdateDraftForbiddenError,
  UpdateDraftNotFoundError,
  UpdateDraftRevisionConflictError,
  UpdateDraftSlugConflictError
} from '../../../application/use-cases/update-draft.use-case.js';
import { ContentNotEditableError } from '../../../domain/content.js';
import { ContentType } from '../../../domain/content-types.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const CREATE_DRAFT_PORT = Symbol('CREATE_DRAFT_PORT');
export const UPDATE_DRAFT_PORT = Symbol('UPDATE_DRAFT_PORT');
export const ACCESS_TOKEN_VERIFIER = Symbol('ACCESS_TOKEN_VERIFIER');

const createDraftSchema = z.object({
  type: z.enum([ContentType.Article, ContentType.Page]),
  title: z.string().trim().min(1).max(300),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u).optional()
});
const updateDraftSchema = z.object({
  revision: z.number().int().positive(),
  title: z.string().trim().min(1).max(300),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u),
  body: z.string().max(1_000_000),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional()
});

@Controller('api/admin/content')
export class ContentController {
  constructor(
    @Inject(CREATE_DRAFT_PORT) private readonly createDraftUseCase: CreateDraft,
    @Inject(UPDATE_DRAFT_PORT) private readonly updateDraftUseCase: UpdateDraft,
    @Inject(ACCESS_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDraft(
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Body() body: unknown
  ): Promise<CreateDraftResult> {
    const actor = await this.authenticate(authorization);
    const parsed = createDraftSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_request', message: 'Content type and title are required' }
      });
    }

    try {
      return await this.createDraftUseCase.execute({
        actorId: actor.userId,
        actorIp,
        type: parsed.data.type,
        title: parsed.data.title,
        ...(parsed.data.slug === undefined ? {} : { slug: parsed.data.slug })
      });
    } catch (error: unknown) {
      if (
        error instanceof CreateDraftActorNotFoundError ||
        error instanceof CreateDraftActorInactiveError
      ) {
        throw unauthorized();
      }
      if (error instanceof CreateDraftForbiddenError) {
        throw new ForbiddenException({
          error: { code: 'forbidden', message: 'Not authorized to create content' }
        });
      }
      if (error instanceof CreateDraftSlugConflictError) {
        throw new ConflictException({
          error: { code: 'slug_conflict', message: 'Content slug already exists' }
        });
      }
      throw error;
    }
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updateDraft(
    @Param('id') contentId: string,
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Body() body: unknown
  ): Promise<UpdateDraftResult> {
    const actor = await this.authenticate(authorization);
    const parsed = updateDraftSchema.safeParse(body);
    if (contentId.trim().length === 0 || !parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_request', message: 'A valid draft revision is required' }
      });
    }

    try {
      return await this.updateDraftUseCase.execute({
        actorId: actor.userId,
        actorIp,
        contentId,
        revision: parsed.data.revision,
        title: parsed.data.title,
        slug: parsed.data.slug,
        body: parsed.data.body,
        ...(parsed.data.seoTitle === undefined ? {} : { seoTitle: parsed.data.seoTitle }),
        ...(parsed.data.seoDescription === undefined
          ? {}
          : { seoDescription: parsed.data.seoDescription })
      });
    } catch (error: unknown) {
      if (
        error instanceof UpdateDraftActorNotFoundError ||
        error instanceof UpdateDraftActorInactiveError
      ) {
        throw unauthorized();
      }
      if (error instanceof UpdateDraftNotFoundError) {
        throw new NotFoundException({
          error: { code: 'content_not_found', message: 'Content draft was not found' }
        });
      }
      if (error instanceof UpdateDraftForbiddenError) {
        throw new ForbiddenException({
          error: { code: 'forbidden', message: 'Not authorized to edit this content' }
        });
      }
      if (error instanceof UpdateDraftRevisionConflictError) {
        throw new ConflictException({
          error: { code: 'revision_conflict', message: 'Content has changed since this edit' }
        });
      }
      if (error instanceof UpdateDraftSlugConflictError) {
        throw new ConflictException({
          error: { code: 'slug_conflict', message: 'Content slug already exists' }
        });
      }
      if (error instanceof ContentNotEditableError) {
        throw new ConflictException({
          error: { code: 'content_not_editable', message: 'Only drafts can be edited' }
        });
      }
      throw error;
    }
  }

  private async authenticate(authorization: string | undefined): Promise<{ userId: string }> {
    const match = /^Bearer\s+(\S+)$/iu.exec(authorization ?? '');
    if (!match?.[1]) {
      throw unauthorized();
    }
    try {
      return await this.tokenVerifier.verifyAccessToken(match[1]);
    } catch (error: unknown) {
      if (error instanceof AccessTokenVerificationError) {
        throw unauthorized();
      }
      throw error;
    }
  }
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'Access token is invalid' }
  });
}
