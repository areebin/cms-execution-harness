import { createRoot } from 'react-dom/client';
import { CmsAdminApp } from './app/CmsAdminApp.js';
import { HttpAuthGateway } from './features/auth/api/auth.api.js';
import { HttpDraftCreationGateway } from './features/content/api/content.api.js';
import { HttpMediaGateway } from './features/media/api/media.api.js';
import './design-system/tokens/theme.css';

const root = document.getElementById('root');

if (root) {
  const auth = new HttpAuthGateway(window.fetch.bind(window));
  const content = new HttpDraftCreationGateway(window.fetch.bind(window));
  const media = new HttpMediaGateway(window.fetch.bind(window));
  createRoot(root).render(
    <CmsAdminApp auth={auth} content={content} media={media} activePath={window.location.pathname} />
  );
}
