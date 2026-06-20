import {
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

import type { PublishContent, PublishContentResult } from '../../../application/ports/in/publish-content.port.js';
import {
  ContentNotFoundError,
  PublishActorInactiveError,
  PublishActorNotFoundError,
  PublishContentForbiddenError,
  PublishContentRevisionConflictError
} from '../../../application/use-cases/publish-content.use-case.js';
import { InvalidContentTransitionError, PublishRequirementsError } from '../../../domain/content.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const PUBLISH_CONTENT_PORT = Symbol('PUBLISH_CONTENT_PORT');
export const PUBLISH_ACCESS_TOKEN_VERIFIER = Symbol('PUBLISH_ACCESS_TOKEN_VERIFIER');

@Controller('api/admin/content')
export class PublishContentController {
  constructor(
    @Inject(PUBLISH_CONTENT_PORT) private readonly publishContent: PublishContent,
    @Inject(PUBLISH_ACCESS_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  async publish(
    @Param('id') contentId: string,
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string
  ): Promise<PublishContentResult> {
    const actor = await this.authenticate(authorization);
    try {
      return await this.publishContent.execute({ actorId: actor.userId, actorIp, contentId });
    } catch (error: unknown) {
      if (error instanceof PublishActorNotFoundError || error instanceof PublishActorInactiveError) {
        throw unauthorized();
      }
      if (error instanceof ContentNotFoundError) {
        throw new NotFoundException({ error: { code: 'content_not_found', message: 'Content was not found' } });
      }
      if (error instanceof PublishContentForbiddenError) {
        throw new ForbiddenException({ error: { code: 'forbidden', message: 'Not authorized to publish content' } });
      }
      if (error instanceof PublishContentRevisionConflictError) {
        throw new ConflictException({ error: { code: 'revision_conflict', message: 'Content changed during publication' } });
      }
      if (error instanceof PublishRequirementsError) {
        throw new ConflictException({
          error: { code: 'publish_requirements_missing', message: 'Content is not ready to publish', details: { missing: error.missingRequirements } }
        });
      }
      if (error instanceof InvalidContentTransitionError) {
        throw new ConflictException({ error: { code: 'content_not_publishable', message: 'Content cannot be published' } });
      }
      throw error;
    }
  }

  private async authenticate(authorization: string | undefined): Promise<{ userId: string }> {
    const match = /^Bearer\s+(\S+)$/iu.exec(authorization ?? '');
    if (!match?.[1]) throw unauthorized();
    try {
      return await this.tokenVerifier.verifyAccessToken(match[1]);
    } catch (error: unknown) {
      if (error instanceof AccessTokenVerificationError) throw unauthorized();
      throw error;
    }
  }
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'Access token is invalid' }
  });
}
