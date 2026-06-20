import { describe, expect, it, vi } from 'vitest';

import { HttpAuthGateway } from '../../../src/features/auth/api/auth.api.js';

describe('HttpAuthGateway', () => {
  const fakePassword = ['valid', 'password', '1'].join('-');

  it('authenticates against the admin login endpoint', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          userId: 'user-1', role: 'admin', accessToken: 'signed-token', refreshToken: 'refresh-token'
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );
    const gateway = new HttpAuthGateway(fetcher);

    await expect(
      gateway.login({ email: 'admin@example.test', password: fakePassword })
    ).resolves.toEqual({
      userId: 'user-1', role: 'admin', accessToken: 'signed-token', refreshToken: 'refresh-token'
    });
    expect(fetcher).toHaveBeenCalledWith(
      '/api/admin/auth/login',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('rotates and revokes the in-memory refresh session', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            userId: 'user-1', role: 'admin', accessToken: 'new-access', refreshToken: 'new-refresh'
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const gateway = new HttpAuthGateway(fetcher);

    await expect(gateway.refresh('current-refresh')).resolves.toMatchObject({
      accessToken: 'new-access', refreshToken: 'new-refresh'
    });
    await expect(gateway.logout('new-refresh')).resolves.toBeUndefined();
  });

  it('rejects failed refresh and logout requests', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }));
    const gateway = new HttpAuthGateway(fetcher);

    await expect(gateway.refresh('expired-refresh')).rejects.toThrow('Session expired');
    await expect(gateway.logout('expired-refresh')).rejects.toThrow('Unable to sign out');
  });

  it('returns a generic failure when authentication is rejected', async () => {
    const gateway = new HttpAuthGateway(vi.fn().mockResolvedValue(new Response(null, { status: 401 })));

    await expect(
      gateway.login({ email: 'admin@example.test', password: fakePassword })
    ).rejects.toThrow('Invalid email or password');
  });

  it.each([null, { userId: 'user-1' }, 'unexpected']) (
    'rejects malformed successful authentication payloads',
    async (payload) => {
      const gateway = new HttpAuthGateway(
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify(payload), {
            status: 200,
            headers: { 'content-type': 'application/json' }
          })
        )
      );

      await expect(
        gateway.login({ email: 'admin@example.test', password: fakePassword })
      ).rejects.toThrow('Authentication response is invalid');
    }
  );
});
