import type { AdminRoute } from '../routes/admin-routes.js';
import '../../design-system/tokens/theme.css';
import './admin-shell.css';

export type AdminShellProps = {
  routes: AdminRoute[];
  activePath: string;
};

export function AdminShell({ routes, activePath }: AdminShellProps) {
  const activeRoute = routes.find((route) => route.path === activePath) ?? routes[0];

  return (
    <div className="admin-shell">
      <header className="admin-shell__header">
        <a className="admin-shell__skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="admin-shell__brand">CMS Admin</div>
      </header>
      <div className="admin-shell__body">
        <nav className="admin-shell__nav" aria-label="Primary">
          {routes.map((route) => (
            <a
              key={route.path}
              className="admin-shell__nav-link"
              href={route.path}
              aria-current={route.path === activeRoute?.path ? 'page' : undefined}
            >
              {route.label}
            </a>
          ))}
        </nav>
        <main id="main-content" className="admin-shell__main" tabIndex={-1}>
          <h1>{activeRoute?.label}</h1>
          <p className="admin-shell__placeholder">Workspace foundation ready.</p>
        </main>
      </div>
    </div>
  );
}
