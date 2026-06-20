import {
  BadRequestException,
  Body,
  ConflictException,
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
  Patch,
  Query,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type {
  DeleteMedia,
  ListMedia,
  UpdateMediaMetadata
} from '../../../application/ports/in/manage-media.port.js';
import {
  MediaManagementActorError,
  MediaManagementForbiddenError,
  MediaMetadataInvalidError,
  MediaNotFoundError,
  MediaReferencedError
} from '../../../application/use-cases/manage-media.use-cases.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const LIST_MEDIA_PORT = Symbol('LIST_MEDIA_PORT');
export const UPDATE_MEDIA_METADATA_PORT = Symbol('UPDATE_MEDIA_METADATA_PORT');
export const DELETE_MEDIA_PORT = Symbol('DELETE_MEDIA_PORT');
export const MEDIA_MANAGEMENT_TOKEN_VERIFIER = Symbol('MEDIA_MANAGEMENT_TOKEN_VERIFIER');

const metadataSchema = z.object({
  altText: z.string().max(500),
  caption: z.string().max(2000)
});

@Controller('api/admin/media')
export class MediaManagementController {
  constructor(
    @Inject(LIST_MEDIA_PORT) private readonly listMedia: ListMedia,
    @Inject(UPDATE_MEDIA_METADATA_PORT) private readonly updateMedia: UpdateMediaMetadata,
    @Inject(DELETE_MEDIA_PORT) private readonly deleteMedia: DeleteMedia,
    @Inject(MEDIA_MANAGEMENT_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Get()
  async list(
    @Headers('authorization') authorization: string | undefined,
    @Query('search') search?: string,
    @Query('uploadedBy') uploadedBy?: string,
    @Query('uploadedFrom') uploadedFrom?: string,
    @Query('uploadedTo') uploadedTo?: string,
    @Query('page') pageValue?: string,
    @Query('pageSize') pageSizeValue?: string
  ) {
    const actor = await this.authenticate(authorization);
    const page = positiveInteger(pageValue, 1);
    const pageSize = positiveInteger(pageSizeValue, 24, 100);
    const from = optionalDate(uploadedFrom);
    const to = optionalDate(uploadedTo);
    try {
      return await this.listMedia.execute({
        actorId: actor.userId,
        ...(search === undefined ? {} : { search }),
        ...(uploadedBy === undefined ? {} : { uploadedBy }),
        ...(from === undefined ? {} : { uploadedFrom: from }),
        ...(to === undefined ? {} : { uploadedTo: to }),
        page,
        pageSize
      });
    } catch (error: unknown) {
      this.mapError(error);
    }
  }

  @Patch(':id')
  async update(
    @Param('id') mediaId: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: unknown
  ) {
    const actor = await this.authenticate(authorization);
    const parsed = metadataSchema.safeParse(body);
    if (!parsed.success) throw invalidRequest();
    try {
      return await this.updateMedia.execute({ actorId: actor.userId, mediaId, ...parsed.data });
    } catch (error: unknown) {
      this.mapError(error);
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') mediaId: string,
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Query('force') forceValue?: string
  ): Promise<void> {
    const actor = await this.authenticate(authorization);
    if (forceValue !== undefined && forceValue !== 'true' && forceValue !== 'false') throw invalidRequest();
    try {
      await this.deleteMedia.execute({
        actorId: actor.userId,
        actorIp,
        mediaId,
        force: forceValue === 'true'
      });
    } catch (error: unknown) {
      this.mapError(error);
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

  private mapError(error: unknown): never {
    if (error instanceof MediaManagementActorError) throw unauthorized();
    if (error instanceof MediaManagementForbiddenError) {
      throw new ForbiddenException({ error: { code: 'forbidden', message: 'Not authorized to manage this media' } });
    }
    if (error instanceof MediaNotFoundError) {
      throw new NotFoundException({ error: { code: 'media_not_found', message: 'Media was not found' } });
    }
    if (error instanceof MediaReferencedError) {
      throw new ConflictException({
        error: { code: 'media_referenced', message: 'Media is referenced by content and cannot be deleted' }
      });
    }
    if (error instanceof MediaMetadataInvalidError) throw invalidRequest();
    throw error;
  }
}

function positiveInteger(value: string | undefined, fallback: number, maximum?: number): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || (maximum !== undefined && parsed > maximum)) throw invalidRequest();
  return parsed;
}

function optionalDate(value: string | undefined): Date | undefined {
  if (value === undefined) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) throw invalidRequest();
  return parsed;
}

function invalidRequest(): BadRequestException {
  return new BadRequestException({ error: { code: 'invalid_request', message: 'Media request is invalid' } });
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'Access token is invalid' }
  });
}
