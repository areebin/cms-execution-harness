import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MediaLibrary } from '../../../src/features/media/components/MediaLibrary.js';

describe('MediaLibrary', () => {
  it('lists media and refreshes the grid after direct upload finalization', async () => {
    const list = vi.fn()
      .mockResolvedValueOnce({ items: [], total: 0 })
      .mockResolvedValueOnce({
        items: [{
          id: 'media-1', storageKey: 'uploads/media-1/photo.png', filename: 'photo.png',
          mimeType: 'image/png', sizeBytes: 8, altText: 'Photo', caption: '',
          uploadedBy: 'author-1', uploadedAt: '2026-06-20T01:00:00.000Z', variants: {}
        }], total: 1
      });
    const upload = vi.fn().mockResolvedValue({ mediaId: 'media-1' });
    render(<MediaLibrary accessToken="token" gateway={{
      list, upload, updateMetadata: vi.fn(), delete: vi.fn()
    }} />);

    expect(await screen.findByText('No media found')).toBeInTheDocument();
    const file = new File([new Uint8Array(8)], 'photo.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Choose media file'), { target: { files: [file] } });
    fireEvent.change(screen.getByLabelText('Alt text'), { target: { value: 'Photo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Upload media' }));

    await waitFor(() => expect(upload).toHaveBeenCalledWith('token', file, {
      altText: 'Photo', caption: ''
    }));
    expect(await screen.findByText('photo.png')).toBeInTheDocument();
  });

  it('edits alt text and caption from the media details form', async () => {
    const media = {
      id: 'media-1', storageKey: 'uploads/media-1/photo.png', filename: 'photo.png',
      mimeType: 'image/png', sizeBytes: 8, altText: 'Old text', caption: '',
      uploadedBy: 'author-1', uploadedAt: '2026-06-20T01:00:00.000Z', variants: {}
    };
    const updateMetadata = vi.fn().mockResolvedValue({ ...media, altText: 'New text' });
    render(<MediaLibrary accessToken="token" gateway={{
      list: vi.fn().mockResolvedValue({ items: [media], total: 1 }),
      upload: vi.fn(), updateMetadata, delete: vi.fn()
    }} />);

    expect(await screen.findByText('photo.png')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Edit photo.png' }));
    fireEvent.change(screen.getByLabelText('Edit alt text'), { target: { value: 'New text' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save metadata' }));

    await waitFor(() => expect(updateMetadata).toHaveBeenCalledWith('token', 'media-1', {
      altText: 'New text', caption: ''
    }));
  });
});
