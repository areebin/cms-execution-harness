import { useState } from 'react';

import type { AuthGateway, AuthSession } from '../features/auth/types/auth.types.js';
import { LoginPage } from '../features/auth/components/LoginPage.js';
import type {
  ContentSubmissionGateway,
  ContentPublicationGateway,
  DraftCreationGateway,
  DraftUpdateGateway
} from '../features/content/api/content.api.js';
import { ContentWorkspace } from '../features/content/components/ContentWorkspace.js';
import type { MediaGateway } from '../features/media/api/media.api.js';
import { MediaLibrary } from '../features/media/components/MediaLibrary.js';
import { AdminShell } from './layouts/AdminShell.js';
import { adminRoutes } from './routes/admin-routes.js';

export type CmsAdminAppProps = {
  auth: AuthGateway;
  content: DraftCreationGateway & DraftUpdateGateway & ContentSubmissionGateway & ContentPublicationGateway;
  media?: MediaGateway;
  activePath: string;
};

export function CmsAdminApp({ auth, content, media, activePath }: CmsAdminAppProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);

  const submit = (): void => {
    setBusy(true);
    setError(null);
    void auth
      .login({ email, password })
      .then(setSession)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Unable to sign in');
      })
      .finally(() => setBusy(false));
  };

  if (session === null) {
    return (
      <LoginPage
        email={email}
        password={password}
        busy={busy}
        error={error}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={submit}
      />
    );
  }

  const signOut = (): void => {
    void auth.logout(session.refreshToken).finally(() => setSession(null));
  };

  return (
    <AdminShell routes={adminRoutes} activePath={activePath} onLogout={signOut}>
      {activePath === '/content' ? (
        <ContentWorkspace
          accessToken={session.accessToken}
          canPublish={session.role === 'admin' || session.role === 'editor'}
          gateway={content}
        />
      ) : undefined}
      {activePath === '/media' && media !== undefined ? (
        <MediaLibrary accessToken={session.accessToken} gateway={media} />
      ) : undefined}
    </AdminShell>
  );
}
