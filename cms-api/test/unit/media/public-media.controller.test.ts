import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { PublicMediaController } from '../../../src/modules/media/adapters/in/http/public-media.controller.js';
import { PublicMediaNotFoundError } from '../../../src/modules/media/application/use-cases/get-public-media.use-case.js';
import { ApiKeyVerificationError } from '../../../src/shared/auth/api-key-verifier.port.js';

describe('PublicMediaController', () => {
  it('returns signed media metadata for a valid API key', async () => {
    const execute = vi.fn().mockResolvedValue({ id: 'media-1', url: 'https://media.test/original' });
    const verify = vi.fn().mockResolvedValue(undefined);
    const controller = new PublicMediaController({ execute }, { verify });

    await expect(controller.get('media-1', 'api-key')).resolves.toMatchObject({ id: 'media-1' });
    expect(verify).toHaveBeenCalledWith('api-key');
  });

  it('maps invalid keys and missing media', async () => {
    const invalid = new PublicMediaController(
      { execute: vi.fn() }, { verify: vi.fn().mockRejectedValue(new ApiKeyVerificationError()) }
    );
    await expect(invalid.get('media-1', 'bad')).rejects.toBeInstanceOf(UnauthorizedException);
    const missing = new PublicMediaController(
      { execute: vi.fn().mockRejectedValue(new PublicMediaNotFoundError()) },
      { verify: vi.fn().mockResolvedValue(undefined) }
    );
    await expect(missing.get('media-1', 'valid')).rejects.toBeInstanceOf(NotFoundException);
  });
});
