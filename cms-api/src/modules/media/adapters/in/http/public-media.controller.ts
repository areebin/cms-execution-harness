import { Controller, Get, Headers, Inject, NotFoundException, Param, UnauthorizedException } from '@nestjs/common';

import type { GetPublicMedia, PublicMedia } from '../../../application/ports/in/get-public-media.port.js';
import { PublicMediaNotFoundError } from '../../../application/use-cases/get-public-media.use-case.js';
import {
  ApiKeyVerificationError,
  type ApiKeyVerifier
} from '../../../../../shared/auth/api-key-verifier.port.js';

export const GET_PUBLIC_MEDIA_PORT = Symbol('GET_PUBLIC_MEDIA_PORT');
export const PUBLIC_MEDIA_API_KEY_VERIFIER = Symbol('PUBLIC_MEDIA_API_KEY_VERIFIER');

@Controller('api/v1/media')
export class PublicMediaController {
  constructor(
    @Inject(GET_PUBLIC_MEDIA_PORT) private readonly getMedia: GetPublicMedia,
    @Inject(PUBLIC_MEDIA_API_KEY_VERIFIER) private readonly apiKeyVerifier: ApiKeyVerifier
  ) {}

  @Get(':id')
  async get(
    @Param('id') mediaId: string,
    @Headers('x-api-key') apiKey: string | undefined
  ): Promise<PublicMedia> {
    if (apiKey === undefined || apiKey.trim().length === 0) throw unauthorized();
    try {
      await this.apiKeyVerifier.verify(apiKey);
    } catch (error: unknown) {
      if (error instanceof ApiKeyVerificationError) throw unauthorized();
      throw error;
    }
    try {
      return await this.getMedia.execute({ mediaId });
    } catch (error: unknown) {
      if (error instanceof PublicMediaNotFoundError) {
        throw new NotFoundException({ error: { code: 'not_found', message: 'Media was not found' } });
      }
      throw error;
    }
  }
}

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException({
    error: { code: 'authentication_failed', message: 'API key is invalid' }
  });
}
