import { BadRequestException, ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { MediaController } from '../../../src/modules/media/adapters/in/http/media.controller.js';
import { InvalidAccessTokenError } from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';
import { FinalizeMediaForbiddenError, UploadedObjectSignatureError } from '../../../src/modules/media/application/use-cases/finalize-media.use-case.js';

describe('MediaController', () => {
  it('presigns and finalizes uploads for the verified actor', async () => {
    const presign = vi.fn().mockResolvedValue({ uploadId: 'upload-1', uploadUrl: 'https://storage.test' });
    const finalize = vi.fn().mockResolvedValue({ mediaId: 'media-1' });
    const controller = new MediaController(
      { execute: presign }, { execute: finalize },
      { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) }
    );

    await controller.presign('Bearer token', {
      filename: 'header.png', mimeType: 'image/png', sizeBytes: 1024
    });
    await controller.finalize('Bearer token', '127.0.0.1', {
      uploadId: 'upload-1', altText: 'Header', caption: 'Hero'
    });
    expect(presign).toHaveBeenCalledWith({
      filename: 'header.png', mimeType: 'image/png', sizeBytes: 1024, uploadedBy: 'editor-1'
    });
    expect(finalize).toHaveBeenCalledWith({
      uploadId: 'upload-1', actorId: 'editor-1', actorIp: '127.0.0.1',
      altText: 'Header', caption: 'Hero'
    });
  });

  it('maps invalid requests, credentials, authorization, and signatures safely', async () => {
    const invalid = new MediaController(
      { execute: vi.fn() }, { execute: vi.fn() },
      { verifyAccessToken: vi.fn().mockRejectedValue(new InvalidAccessTokenError()) }
    );
    await expect(invalid.presign(undefined, {})).rejects.toBeInstanceOf(UnauthorizedException);

    const validVerifier = { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) };
    const malformed = new MediaController({ execute: vi.fn() }, { execute: vi.fn() }, validVerifier);
    await expect(malformed.presign('Bearer token', { filename: '' }))
      .rejects.toBeInstanceOf(BadRequestException);

    const forbidden = new MediaController(
      { execute: vi.fn() }, { execute: vi.fn().mockRejectedValue(new FinalizeMediaForbiddenError()) }, validVerifier
    );
    await expect(forbidden.finalize('Bearer token', '127.0.0.1', { uploadId: 'upload-1' }))
      .rejects.toBeInstanceOf(ForbiddenException);

    const badSignature = new MediaController(
      { execute: vi.fn() }, { execute: vi.fn().mockRejectedValue(new UploadedObjectSignatureError('key')) }, validVerifier
    );
    await expect(badSignature.finalize('Bearer token', '127.0.0.1', { uploadId: 'upload-1' }))
      .rejects.toBeInstanceOf(ConflictException);
  });
});
