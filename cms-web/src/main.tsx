import { createRoot } from 'react-dom/client';
import { AdminShell } from './app/layouts/AdminShell.js';
import { adminRoutes } from './app/routes/admin-routes.js';

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(<AdminShell routes={adminRoutes} activePath={window.location.pathname} />);
}
