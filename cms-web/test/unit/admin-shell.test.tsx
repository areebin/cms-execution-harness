import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AdminShell } from '../../src/app/layouts/AdminShell.js';
import { adminRoutes } from '../../src/app/routes/admin-routes.js';

describe('AdminShell', () => {
  it('renders the CMS admin shell with accessible MVP navigation', () => {
    render(<AdminShell routes={adminRoutes} activePath="/content" />);

    expect(screen.getByRole('banner')).toHaveTextContent('CMS Admin');
    expect(screen.getByRole('main')).toHaveTextContent('Content');

    const navigation = screen.getByRole('navigation', { name: 'Primary' });
    const navItems = within(navigation).getAllByRole('link');

    expect(navItems.map((item) => item.textContent)).toEqual([
      'Dashboard',
      'Content',
      'Media',
      'Users',
      'Audit'
    ]);
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Content');
  });

  it('falls back to the dashboard route when the active path is unknown', () => {
    render(<AdminShell routes={adminRoutes} activePath="/missing" />);

    expect(screen.getByRole('main')).toHaveTextContent('Dashboard');
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Dashboard');
  });

  it('renders the active feature workspace inside the shell', () => {
    render(
      <AdminShell routes={adminRoutes} activePath="/content">
        <section aria-label="Content workspace">Draft form</section>
      </AdminShell>
    );

    expect(screen.getByRole('region', { name: 'Content workspace' })).toHaveTextContent('Draft form');
    expect(screen.queryByText('Workspace foundation ready.')).not.toBeInTheDocument();
  });
});
