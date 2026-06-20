import type {
  AuthGateway,
  AuthSession,
  LoginCredentials
} from '../types/auth.types.js';

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class HttpAuthGateway implements AuthGateway {
  constructor(private readonly fetcher: FetchLike) {}

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const response = await this.fetcher('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!response.ok) {
      throw new Error('Invalid email or password');
    }

    return parseSession(await response.json());
  }

  async refresh(refreshToken: string): Promise<AuthSession> {
    const response = await this.fetcher('/api/admin/auth/refresh', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    if (!response.ok) {
      throw new Error('Session expired');
    }
    return parseSession(await response.json());
  }

  async logout(refreshToken: string): Promise<void> {
    const response = await this.fetcher('/api/admin/auth/logout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    if (!response.ok) {
      throw new Error('Unable to sign out');
    }
  }
}

function parseSession(body: unknown): AuthSession {
    if (!isAuthSession(body)) {
      throw new Error('Authentication response is invalid');
    }
    return body;
}

function isAuthSession(value: unknown): value is AuthSession {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const session = value as Record<string, unknown>;
  return (
    typeof session.userId === 'string' &&
    typeof session.role === 'string' &&
    typeof session.accessToken === 'string' &&
    typeof session.refreshToken === 'string'
  );
}
