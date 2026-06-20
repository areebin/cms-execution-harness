import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';

import { ContentWorkspace } from '../../../src/features/content/components/ContentWorkspace.js';

describe('ContentWorkspace', () => {
  it('creates a draft and shows its persisted identity and status', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1',
      type: 'article',
      title: 'First Article',
      slug: 'first-article',
      status: 'draft',
      authorId: 'author-1',
      revision: 1
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));

    await waitFor(() => expect(createDraft).toHaveBeenCalledWith('signed-access-token', {
      type: 'article',
      title: 'First Article'
    }));
    expect(await screen.findByText('Draft saved')).toBeInTheDocument();
    expect(screen.getByText('first-article')).toBeInTheDocument();
  });

  it('supports pages and reports create failures without losing form input', async () => {
    const createDraft = vi.fn().mockRejectedValue(new Error('Unable to create content'));
    render(
      <ContentWorkspace accessToken="signed-access-token" gateway={{ createDraft, updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }} />
    );

    fireEvent.change(screen.getByLabelText('Content type'), { target: { value: 'page' } });
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'About' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to create content');
    expect(screen.getByLabelText('Title')).toHaveValue('About');
    expect(createDraft).toHaveBeenCalledWith('signed-access-token', {
      type: 'page',
      title: 'About'
    });
  });

  it('requires a title before creating a draft', () => {
    const createDraft = vi.fn();
    render(
      <ContentWorkspace accessToken="signed-access-token" gateway={{ createDraft, updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }} />
    );

    const form = screen.getByRole('button', { name: 'Create draft' }).closest('form');
    expect(form).not.toBeNull();
    if (form !== null) {
      fireEvent.submit(form);
    }

    expect(createDraft).not.toHaveBeenCalled();
  });

  it('normalizes non-error create failures', async () => {
    const createDraft = vi.fn().mockRejectedValue('network unavailable');
    render(
      <ContentWorkspace accessToken="signed-access-token" gateway={{ createDraft, updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }} />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to create content');
  });

  it('autosaves editor changes with the current server revision', async () => {
    const savedAt = new Date('2026-06-19T02:00:00.000Z');
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1',
      type: 'article',
      title: 'First Article',
      slug: 'first-article',
      status: 'draft',
      authorId: 'author-1',
      revision: 1
    });
    const updateDraft = vi.fn().mockReturnValue(of({ revision: 2, savedAt }));
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft, submitContent: vi.fn(), publishContent: vi.fn() }}
        autosaveDebounceMs={0}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    expect(await screen.findByRole('textbox', { name: 'Body' })).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Body' }), {
      target: { value: '<p>Updated body.</p>' }
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'SEO title' }), {
      target: { value: 'First Article for search' }
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'SEO description' }), {
      target: { value: 'A useful search result description.' }
    });

    await waitFor(() =>
      expect(updateDraft).toHaveBeenCalledWith(
        'signed-access-token',
        expect.objectContaining({
          contentId: 'content-1',
          revision: 1,
          title: 'First Article',
          slug: 'first-article',
          body: '<p>Updated body.</p>',
          seoTitle: 'First Article for search',
          seoDescription: 'A useful search result description.'
        })
      )
    );
    expect(await screen.findByRole('status', { name: 'Autosave status' })).toHaveTextContent('Saved');

    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Revised title' }
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Slug' }), {
      target: { value: 'revised-title' }
    });
    const editorForm = screen.getByRole('textbox', { name: 'Body' }).closest('form');
    expect(editorForm).not.toBeNull();
    if (editorForm !== null) {
      fireEvent.submit(editorForm);
    }
  });

  it('submits the current saved revision for review', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const submitContent = vi.fn().mockResolvedValue({
      status: 'in_review', revision: 2, submittedAt: new Date('2026-06-19T03:00:00.000Z')
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft: vi.fn(), submitContent, publishContent: vi.fn() }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));

    await waitFor(() =>
      expect(submitContent).toHaveBeenCalledWith('signed-access-token', 'content-1', 1)
    );
    expect(await screen.findByText('In review')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Body' })).toBeDisabled();
  });

  it('blocks submission until a pending edit has been persisted', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const updateDraft = vi.fn().mockReturnValue(
      of({ revision: 2, savedAt: new Date('2026-06-19T03:00:00.000Z') })
    );
    const submitContent = vi.fn().mockResolvedValue({
      status: 'in_review', revision: 3, submittedAt: new Date('2026-06-19T03:01:00.000Z')
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft, submitContent, publishContent: vi.fn() }}
        autosaveDebounceMs={20}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    const bodyEditor = await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.change(bodyEditor, { target: { value: '<p>Ready for review.</p>' } });

    const submitButton = screen.getByRole('button', { name: 'Submit for review' });
    expect(submitButton).toBeDisabled();
    expect(submitContent).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Submit for review' })).toBeEnabled()
    );
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));

    await waitFor(() =>
      expect(submitContent).toHaveBeenCalledWith('signed-access-token', 'content-1', 2)
    );
  });

  it('reports submission failures and keeps the draft editable', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const submitContent = vi.fn().mockRejectedValue(new Error('Unable to submit content'));
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft: vi.fn(), submitContent, publishContent: vi.fn() }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to submit content');
    expect(screen.getByRole('textbox', { name: 'Body' })).toBeEnabled();
  });

  it('allows an Editor to publish reviewed content and adopts the published revision', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const submitContent = vi.fn().mockResolvedValue({
      status: 'in_review', revision: 2, submittedAt: new Date('2026-06-19T03:00:00.000Z')
    });
    const publishContent = vi.fn().mockResolvedValue({
      status: 'published', revision: 3, publishedAt: new Date('2026-06-19T04:00:00.000Z')
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        canPublish
        gateway={{ createDraft, updateDraft: vi.fn(), submitContent, publishContent }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    await screen.findByText('In review');
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() =>
      expect(publishContent).toHaveBeenCalledWith('signed-access-token', 'content-1')
    );
    expect(await screen.findByText('Published')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Body' })).toBeDisabled();
  });

  it('does not offer publication to an Author after submission', async () => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const submitContent = vi.fn().mockResolvedValue({
      status: 'in_review', revision: 2, submittedAt: new Date('2026-06-19T03:00:00.000Z')
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        gateway={{ createDraft, updateDraft: vi.fn(), submitContent, publishContent: vi.fn() }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));

    await screen.findByText('In review');
    expect(screen.queryByRole('button', { name: 'Publish' })).not.toBeInTheDocument();
    expect(screen.getByText('Awaiting editor review')).toBeInTheDocument();
  });

  it.each([
    [new Error('Unable to publish content'), 'Unable to publish content'],
    ['network unavailable', 'Unable to publish content']
  ])('reports publication failure %s and keeps the item in review', async (failure, message) => {
    const createDraft = vi.fn().mockResolvedValue({
      id: 'content-1', type: 'article', title: 'First Article', slug: 'first-article',
      status: 'draft', authorId: 'author-1', revision: 1
    });
    const submitContent = vi.fn().mockResolvedValue({
      status: 'in_review', revision: 2, submittedAt: new Date('2026-06-19T03:00:00.000Z')
    });
    render(
      <ContentWorkspace
        accessToken="signed-access-token"
        canPublish
        gateway={{
          createDraft,
          updateDraft: vi.fn(),
          submitContent,
          publishContent: vi.fn().mockRejectedValue(failure)
        }}
      />
    );

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'First Article' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }));
    await screen.findByRole('textbox', { name: 'Body' });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    await screen.findByText('In review');
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByText('In review')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publish' })).toBeEnabled();
  });
});
