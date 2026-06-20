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
  Post,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type {
  SubmitContent,
  SubmitContentResult
} from '../../../application/ports/in/submit-content.port.js';
import {
  SubmitContentActorInactiveError,
  SubmitContentActorNotFoundError,
  SubmitContentForbiddenError,
  SubmitContentNotFoundError,
  SubmitContentRevisionConflictError
} from '../../../application/use-cases/submit-content.use-case.js';
import { InvalidContentTransitionError } from '../../../domain/content.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const SUBMIT_CONTENT_PORT = Symbol('SUBMIT_CONTENT_PORT');
export const SUBMIT_ACCESS_TOKEN_VERIFIER = Symbol('SUBMIT_ACCESS_TOKEN_VERIFIER');

const submitSchema = z.object({ revision: z.number().int().positive() });

@Controller('api/admin/content')
export class SubmitContentController {
  constructor(
    @Inject(SUBMIT_CONTENT_PORT) private readonly submitContent: SubmitContent,
    @Inject(SUBMIT_ACCESS_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submit(
    @Param('id') contentId: string,
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Body() body: unknown
  ): Promise<SubmitContentResult> {
    const actor = await this.authenticate(authorization);
    const parsed = submitSchema.safeParse(body);
    if (contentId.trim().length === 0 || !parsed.success) {
      throw new BadRequestException({
        error: { code: 'invalid_request', message: 'A valid content revision is required' }
      });
    }

    try {
      return await this.submitContent.execute({
        actorId: actor.userId,
        actorIp,
        contentId,
        revision: parsed.data.revision
      });
    } catch (error: unknown) {
      if (
        error instanceof SubmitContentActorNotFoundError ||
        error instanceof SubmitContentActorInactiveError
      ) {
        throw unauthorized();
      }
      if (error instanceof SubmitContentNotFoundError) {
        throw new NotFoundException({
          error: { code: 'content_not_found', message: 'Content draft was not found' }
        });
      }
      if (error instanceof SubmitContentForbiddenError) {
        throw new ForbiddenException({
          error: { code: 'forbidden', message: 'Not authorized to submit this content' }
        });
      }
      if (error instanceof SubmitContentRevisionConflictError) {
        throw new ConflictException({
          error: { code: 'revision_conflict', message: 'Content has changed since this action' }
        });
      }
      if (error instanceof InvalidContentTransitionError) {
        throw new ConflictException({
          error: { code: 'content_not_submittable', message: 'Content cannot be submitted' }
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
