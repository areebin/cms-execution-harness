import { ConflictException, ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { MediaManagementController } from '../../../src/modules/media/adapters/in/http/media-management.controller.js';
import {
  MediaManagementForbiddenError,
  MediaReferencedError
} from '../../../src/modules/media/application/use-cases/manage-media.use-cases.js';

const verifier = { verifyAccessToken: vi.fn().mockResolvedValue({ userId: 'editor-1', role: 'editor' }) };

describe('MediaManagementController', () => {
  it('passes list filters and metadata updates to application ports', async () => {
    const list = vi.fn().mockResolvedValue({ items: [], total: 0 });
    const update = vi.fn().mockResolvedValue({ id: 'media-1' });
    const controller = new MediaManagementController(
      { execute: list }, { execute: update }, { execute: vi.fn() }, verifier
    );

    await controller.list('Bearer token', 'Photo', 'author-1', '2026-06-01', '2026-06-30', '2', '25');
    await controller.update('media-1', 'Bearer token', { altText: 'Photo', caption: 'Caption' });

    expect(list).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'editor-1', search: 'Photo', uploadedBy: 'author-1', page: 2, pageSize: 25
    }));
    expect(update).toHaveBeenCalledWith({
      actorId: 'editor-1', mediaId: 'media-1', altText: 'Photo', caption: 'Caption'
    });
  });

  it('maps ownership and reference failures without leaking details', async () => {
    const forbidden = new MediaManagementController(
      { execute: vi.fn() },
      { execute: vi.fn().mockRejectedValue(new MediaManagementForbiddenError()) },
      { execute: vi.fn() }, verifier
    );
    await expect(forbidden.update('media-1', 'Bearer token', { altText: '', caption: '' }))
      .rejects.toBeInstanceOf(ForbiddenException);

    const referenced = new MediaManagementController(
      { execute: vi.fn() }, { execute: vi.fn() },
      { execute: vi.fn().mockRejectedValue(new MediaReferencedError()) }, verifier
    );
    await expect(referenced.delete('media-1', 'Bearer token', '127.0.0.1', 'false'))
      .rejects.toBeInstanceOf(ConflictException);
  });
});
