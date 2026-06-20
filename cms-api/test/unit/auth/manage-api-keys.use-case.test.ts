import { describe, expect, it } from 'vitest';

import {
  ApiKeyNotFoundError,
  ListApiKeysUseCase,
  RevokeApiKeyUseCase
} from '../../../src/modules/auth/application/use-cases/manage-api-keys.use-case.js';
import {
  ApiKeyActorInactiveError,
  ApiKeyActorNotFoundError,
  IssueApiKeyForbiddenError
} from '../../../src/modules/auth/application/use-cases/issue-api-key.use-case.js';
import type {
  ApiKeyListRecord,
  RevokeApiKeyInput
} from '../../../src/modules/auth/application/ports/out/api-key-dependencies.port.js';

const now = new Date('2026-06-19T06:00:00.000Z');
const record: ApiKeyListRecord = {
  id: 'key-id', name: 'Website', prefix: 'cms_live_abc', lastUsedAt: null,
  revokedAt: null, createdAt: new Date('2026-06-19T05:00:00.000Z')
};

function dependencies(actor: { id: string; role: string; status: string } | null = {
  id: 'admin-1', role: 'admin', status: 'active'
}) {
  const revocations: RevokeApiKeyInput[] = [];
  return {
    revocations,
    shared: {
      actors: { findById: () => Promise.resolve(actor) },
      authorizer: { canManageApiKeys: (role: string) => role === 'admin' },
      clock: { now: () => now },
      ids: { next: () => 'audit-id' },
      repository: {
        persistIssuedKey: () => Promise.resolve(),
        list: () => Promise.resolve([record]),
        revoke: (input: RevokeApiKeyInput) => {
          revocations.push(input);
          return Promise.resolve(input.keyId === 'key-id');
        }
      }
    }
  };
}

describe('API key management use cases', () => {
  it('lists non-secret key metadata for an active Admin', async () => {
    const { shared } = dependencies();
    const list = new ListApiKeysUseCase(shared);

    await expect(list.execute({ actorId: 'admin-1' })).resolves.toEqual([record]);
    expect(JSON.stringify(await list.execute({ actorId: 'admin-1' }))).not.toContain('hash');
  });

  it('enforces active Admin authorization for listing and revocation', async () => {
    for (const [actor, failure] of [
      [null, ApiKeyActorNotFoundError],
      [{ id: 'admin-1', role: 'admin', status: 'deactivated' }, ApiKeyActorInactiveError],
      [{ id: 'editor-1', role: 'editor', status: 'active' }, IssueApiKeyForbiddenError]
    ] as const) {
      const { shared } = dependencies(actor);
      await expect(new ListApiKeysUseCase(shared).execute({ actorId: 'admin-1' }))
        .rejects.toBeInstanceOf(failure);
      await expect(new RevokeApiKeyUseCase(shared).execute({
        actorId: 'admin-1', actorIp: '127.0.0.1', keyId: 'key-id'
      })).rejects.toBeInstanceOf(failure);
    }
  });

  it('revokes a key with an audit event and reports unknown or already-revoked keys', async () => {
    const { shared, revocations } = dependencies();
    const revoke = new RevokeApiKeyUseCase(shared);

    await expect(revoke.execute({ actorId: 'admin-1', actorIp: '127.0.0.1', keyId: 'key-id' }))
      .resolves.toEqual({ id: 'key-id', revokedAt: now });
    expect(revocations).toEqual([{
      keyId: 'key-id', revokedAt: now,
      audit: {
        id: 'audit-id', actorId: 'admin-1', actorIp: '127.0.0.1', action: 'api_key.revoked',
        targetType: 'api_key', targetId: 'key-id', summary: 'Revoked API key: key-id',
        occurredAt: now
      }
    }]);
    await expect(revoke.execute({ actorId: 'admin-1', actorIp: '127.0.0.1', keyId: 'missing' }))
      .rejects.toBeInstanceOf(ApiKeyNotFoundError);
  });
});
