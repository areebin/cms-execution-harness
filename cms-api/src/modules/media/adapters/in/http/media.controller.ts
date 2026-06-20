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
  Post,
  UnauthorizedException
} from '@nestjs/common';
import { z } from 'zod';

import type { PresignUpload, PresignUploadResult } from '../../../application/ports/in/presign-upload.port.js';
import type { FinalizeMedia, FinalizeMediaResult } from '../../../application/ports/in/finalize-media.port.js';
import {
  FinalizeMediaForbiddenError,
  MediaActorInactiveError,
  MediaActorNotFoundError,
  PendingUploadNotFoundError,
  UploadedObjectMismatchError,
  UploadedObjectNotFoundError,
  UploadedObjectSignatureError
} from '../../../application/use-cases/finalize-media.use-case.js';
import {
  MediaFileTooLargeError,
  MediaMetadataValidationError,
  PresignMediaActorInactiveError,
  PresignMediaActorNotFoundError,
  PresignMediaForbiddenError,
  UnsupportedMediaTypeError
} from '../../../application/use-cases/presign-upload.use-case.js';
import {
  AccessTokenVerificationError,
  type AccessTokenVerifier
} from '../../../../../shared/auth/access-token-verifier.port.js';

export const PRESIGN_MEDIA_PORT = Symbol('PRESIGN_MEDIA_PORT');
export const FINALIZE_MEDIA_PORT = Symbol('FINALIZE_MEDIA_PORT');
export const MEDIA_ACCESS_TOKEN_VERIFIER = Symbol('MEDIA_ACCESS_TOKEN_VERIFIER');

const presignSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(100),
  sizeBytes: z.number().int().positive()
});
const finalizeSchema = z.object({
  uploadId: z.string().min(1),
  altText: z.string().max(500).optional(),
  caption: z.string().max(2000).optional()
});

@Controller('api/admin/media')
export class MediaController {
  constructor(
    @Inject(PRESIGN_MEDIA_PORT) private readonly presignUpload: PresignUpload,
    @Inject(FINALIZE_MEDIA_PORT) private readonly finalizeMedia: FinalizeMedia,
    @Inject(MEDIA_ACCESS_TOKEN_VERIFIER) private readonly tokenVerifier: AccessTokenVerifier
  ) {}

  @Post('presign')
  @HttpCode(HttpStatus.OK)
  async presign(
    @Headers('authorization') authorization: string | undefined,
    @Body() body: unknown
  ): Promise<PresignUploadResult> {
    const actor = await this.authenticate(authorization);
    const parsed = presignSchema.safeParse(body);
    if (!parsed.success) throw invalidRequest();
    try {
      return await this.presignUpload.execute({ ...parsed.data, uploadedBy: actor.userId });
    } catch (error: unknown) {
      if (error instanceof PresignMediaActorNotFoundError || error instanceof PresignMediaActorInactiveError) {
        throw unauthorized();
      }
      if (error instanceof PresignMediaForbiddenError) throw forbidden();
      if (
        error instanceof UnsupportedMediaTypeError ||
        error instanceof MediaFileTooLargeError ||
        error instanceof MediaMetadataValidationError
      ) {
        throw invalidRequest();
      }
      throw error;
    }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async finalize(
    @Headers('authorization') authorization: string | undefined,
    @Ip() actorIp: string,
    @Body() body: unknown
  ): Promise<FinalizeMediaResult> {
    const actor = await this.authenticate(authorization);
    const parsed = finalizeSchema.safeParse(body);
    if (!parsed.success) throw invalidRequest();
    try {
      return await this.finalizeMedia.execute({
        actorId: actor.userId,
        actorIp,
        uploadId: parsed.data.uploadId,
        ...(parsed.data.altText === undefined ? {} : { altText: parsed.data.altText }),
        ...(parsed.data.caption === undefined ? {} : { caption: parsed.data.caption })
      });
    } catch (error: unknown) {
      if (error instanceof MediaActorNotFoundError || error instanceof MediaActorInactiveError) {
        throw unauthorized();
      }
      if (error instanceof FinalizeMediaForbiddenError) throw forbidden();
      if (error instanceof PendingUploadNotFoundError || error instanceof UploadedObjectNotFoundError) {
        throw new NotFoundException({
          error: { code: 'upload_not_found', message: 'Pending media upload was not found' }
        });
      }
      if (error instanceof UploadedObjectMismatchError || error instanceof UploadedObjectSignatureError) {
        throw new ConflictException({
          error: { code: 'upload_invalid', message: 'Uploaded media failed validation' }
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
}

function invalidRequest(): BadRequestException {
  return new BadRequestException({
    error: { code: 'invalid_request', message: 'Media request is invalid' }
  });
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'Access token is invalid' }
  });
}

function forbidden(): ForbiddenException {
  return new ForbiddenException({
    error: { code: 'forbidden', message: 'Not authorized to manage this media upload' }
  });
}
