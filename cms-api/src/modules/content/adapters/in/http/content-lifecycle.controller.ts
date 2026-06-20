import {
  BadRequestException, Body, ConflictException, Controller, Delete, ForbiddenException,
  Headers, HttpCode, HttpStatus, Inject, Ip, NotFoundException, Param, Post, UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type {
  ManageContentLifecycleCommand,
  ManageContentLifecycleUseCase
} from '../../../application/use-cases/manage-content-lifecycle.use-case.js';
import {
  ContentLifecycleActorError,
  ContentLifecycleForbiddenError,
  ContentLifecycleNotFoundError
} from '../../../application/use-cases/manage-content-lifecycle.use-case.js';
import { InvalidContentTransitionError, InvalidScheduleError, PublishRequirementsError } from '../../../domain/content.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const MANAGE_CONTENT_LIFECYCLE_PORT = Symbol('MANAGE_CONTENT_LIFECYCLE_PORT');
export const CONTENT_LIFECYCLE_TOKEN_VERIFIER = Symbol('CONTENT_LIFECYCLE_TOKEN_VERIFIER');
type ManagePort = Pick<ManageContentLifecycleUseCase, 'execute'>;
const scheduleSchema = z.object({ scheduledAt: z.iso.datetime() });

@Controller('api/admin/content')
export class ContentLifecycleController {
  constructor(
    @Inject(MANAGE_CONTENT_LIFECYCLE_PORT) private readonly lifecycle: ManagePort,
    @Inject(CONTENT_LIFECYCLE_TOKEN_VERIFIER) private readonly verifier: AccessTokenVerifier
  ) {}

  @Post(':id/reject') reject(@Param('id') id: string, @Headers('authorization') auth: string | undefined, @Ip() ip: string) {
    return this.run(id, auth, ip, { action: 'reject' });
  }
  @Post(':id/unpublish') unpublish(@Param('id') id: string, @Headers('authorization') auth: string | undefined, @Ip() ip: string) {
    return this.run(id, auth, ip, { action: 'unpublish' });
  }
  @Post(':id/archive') archive(@Param('id') id: string, @Headers('authorization') auth: string | undefined, @Ip() ip: string) {
    return this.run(id, auth, ip, { action: 'archive' });
  }
  @Post(':id/reopen') reopen(@Param('id') id: string, @Headers('authorization') auth: string | undefined, @Ip() ip: string) {
    return this.run(id, auth, ip, { action: 'reopen' });
  }
  @Post(':id/schedule') schedule(
    @Param('id') id: string, @Headers('authorization') auth: string | undefined,
    @Ip() ip: string, @Body() body: unknown
  ) {
    const parsed = scheduleSchema.safeParse(body);
    if (!parsed.success) throw invalidRequest();
    return this.run(id, auth, ip, { action: 'schedule', scheduledAt: new Date(parsed.data.scheduledAt) });
  }
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string, @Headers('authorization') auth: string | undefined, @Ip() ip: string): Promise<void> {
    await this.run(id, auth, ip, { action: 'delete' });
  }

  private async run(
    contentId: string,
    authorization: string | undefined,
    actorIp: string,
    action: Pick<ManageContentLifecycleCommand, 'action' | 'scheduledAt'>
  ) {
    const actorId = await this.authenticate(authorization);
    try {
      return await this.lifecycle.execute({ actorId, actorIp, contentId, ...action });
    } catch (error: unknown) {
      if (error instanceof ContentLifecycleActorError) throw unauthorized();
      if (error instanceof ContentLifecycleForbiddenError) {
        throw new ForbiddenException({ error: { code: 'forbidden', message: 'Not authorized to manage content lifecycle' } });
      }
      if (error instanceof ContentLifecycleNotFoundError) {
        throw new NotFoundException({ error: { code: 'content_not_found', message: 'Content was not found' } });
      }
      if (error instanceof InvalidScheduleError) throw invalidRequest();
      if (error instanceof InvalidContentTransitionError || error instanceof PublishRequirementsError) {
        throw new ConflictException({ error: { code: 'invalid_transition', message: error.message } });
      }
      throw error;
    }
  }

  private async authenticate(authorization: string | undefined): Promise<string> {
    const match = /^Bearer\s+(\S+)$/iu.exec(authorization ?? '');
    if (!match?.[1]) throw unauthorized();
    try { return (await this.verifier.verifyAccessToken(match[1])).userId; }
    catch (error: unknown) {
      if (error instanceof AccessTokenVerificationError) throw unauthorized();
      throw error;
    }
  }
}

function invalidRequest(): BadRequestException {
  return new BadRequestException({ error: { code: 'invalid_request', message: 'Lifecycle request is invalid' } });
}
function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({ error: { code: 'authentication_failed', message: 'Access token is invalid' } });
}
