import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CmsAdminApp } from '../../../src/app/CmsAdminApp.js';

describe('CmsAdminApp authentication boundary', () => {
  it('shows the admin workspace only after a successful login', async () => {
    const login = vi.fn().mockResolvedValue({
      userId: 'user-1',
      role: 'admin',
      accessToken: 'signed-token',
      refreshToken: 'refresh-token'
    });
    const fakePassword = ['valid', 'password', '1'].join('-');
    const logout = vi.fn().mockResolvedValue(undefined);
    render(
      <CmsAdminApp
        auth={{ login, refresh: vi.fn(), logout }}
        content={{ createDraft: vi.fn(), updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }}
        activePath="/"
      />
    );

    expect(screen.getByRole('heading', { name: 'Sign in to CMS' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: fakePassword } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument());
    expect(login).toHaveBeenCalledWith({ email: 'admin@example.test', password: fakePassword });
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Sign in to CMS' })).toBeInTheDocument());
    expect(logout).toHaveBeenCalledWith('refresh-token');
  });

  it('keeps the login boundary visible after rejected credentials', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Invalid email or password'));
    render(
      <CmsAdminApp
        auth={{ login, refresh: vi.fn(), logout: vi.fn() }}
        content={{ createDraft: vi.fn(), updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }}
        activePath="/"
      />
    );

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument();
  });

  it('normalizes unknown login failures', async () => {
    const login = vi.fn().mockRejectedValue('network unavailable');
    render(
      <CmsAdminApp
        auth={{ login, refresh: vi.fn(), logout: vi.fn() }}
        content={{ createDraft: vi.fn(), updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }}
        activePath="/"
      />
    );

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to sign in');
  });

  it('shows the content creation workspace on the content route after login', async () => {
    const login = vi.fn().mockResolvedValue({
      userId: 'user-1',
      role: 'author',
      accessToken: 'signed-token',
      refreshToken: 'refresh-token'
    });
    const fakePassword = ['valid', 'password', '1'].join('-');
    render(
      <CmsAdminApp
        auth={{ login, refresh: vi.fn(), logout: vi.fn() }}
        content={{ createDraft: vi.fn(), updateDraft: vi.fn(), submitContent: vi.fn(), publishContent: vi.fn() }}
        activePath="/content"
      />
    );

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'author@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: fakePassword } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Create content' })).toBeInTheDocument();
  });
});
