import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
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

import type { IssueApiKey, IssueApiKeyResult } from '../../../application/ports/in/issue-api-key.port.js';
import type { ListApiKeys, RevokeApiKey } from '../../../application/ports/in/manage-api-keys.port.js';
import type { ApiKeyListRecord } from '../../../application/ports/out/api-key-dependencies.port.js';
import {
  ApiKeyActorInactiveError,
  ApiKeyActorNotFoundError,
  IssueApiKeyForbiddenError
} from '../../../application/use-cases/issue-api-key.use-case.js';
import { ApiKeyNotFoundError } from '../../../application/use-cases/manage-api-keys.use-case.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const ISSUE_API_KEY_PORT = Symbol('ISSUE_API_KEY_PORT');
export const LIST_API_KEYS_PORT = Symbol('LIST_API_KEYS_PORT');
export const REVOKE_API_KEY_PORT = Symbol('REVOKE_API_KEY_PORT');
export const API_KEY_ACCESS_TOKEN_VERIFIER = Symbol('API_KEY_ACCESS_TOKEN_VERIFIER');
const issueSchema = z.object({ name: z.string().trim().min(1).max(100) });

@Controller('api/admin/api-keys')
export class ApiKeyController {
  constructor(
    @Inject(ISSUE_API_KEY_PORT) private readonly issueApiKey: IssueApiKey,
    @Inject(LIST_API_KEYS_PORT) private readonly listApiKeys: ListApiKeys,
    @Inject(REVOKE_API_KEY_PORT) private readonly revokeApiKey: RevokeApiKey,
    @Inject(API_KEY_ACCESS_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async issue(
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Body() body: unknown
  ): Promise<IssueApiKeyResult> {
    return this.withActor(authorization, (actorId) => {
      const parsed = issueSchema.safeParse(body);
      if (!parsed.success) {
        throw new BadRequestException({
          error: { code: 'invalid_request', message: 'API key name is required' }
        });
      }
      return this.issueApiKey.execute({ actorId, actorIp, name: parsed.data.name });
    });
  }

  @Get()
  list(@Headers('authorization') authorization: string | undefined): Promise<ApiKeyListRecord[]> {
    return this.withActor(authorization, (actorId) => this.listApiKeys.execute({ actorId }));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async revoke(
    @Param('id') keyId: string,
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string
  ): Promise<{ id: string; revokedAt: Date }> {
    try {
      return await this.withActor(authorization, (actorId) =>
        this.revokeApiKey.execute({ actorId, actorIp, keyId })
      );
    } catch (error: unknown) {
      if (error instanceof ApiKeyNotFoundError) {
        throw new NotFoundException({
          error: { code: 'api_key_not_found', message: 'API key was not found' }
        });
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

  private async withActor<T>(
    authorization: string | undefined,
    operation: (actorId: string) => Promise<T>
  ): Promise<T> {
    const actor = await this.authenticate(authorization);
    try {
      return await operation(actor.userId);
    } catch (error: unknown) {
      if (error instanceof ApiKeyActorNotFoundError || error instanceof ApiKeyActorInactiveError) {
        throw unauthorized();
      }
      if (error instanceof IssueApiKeyForbiddenError) {
        throw new ForbiddenException({
          error: { code: 'forbidden', message: 'Not authorized to manage API keys' }
        });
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
