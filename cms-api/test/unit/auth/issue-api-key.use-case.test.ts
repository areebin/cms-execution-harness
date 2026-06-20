import { describe, expect, it } from 'vitest';

import {
  ApiKeyActorInactiveError,
  ApiKeyActorNotFoundError,
  IssueApiKeyForbiddenError,
  IssueApiKeyUseCase
} from '../../../src/modules/auth/application/use-cases/issue-api-key.use-case.js';
import type { PersistIssuedApiKeyInput } from '../../../src/modules/auth/application/ports/out/api-key-dependencies.port.js';

const now = new Date('2026-06-19T05:00:00.000Z');

function makeUseCase(actor: { id: string; role: string; status: string } | null = {
  id: 'admin-1', role: 'admin', status: 'active'
}) {
  const writes: PersistIssuedApiKeyInput[] = [];
  const ids = ['key-id', 'audit-id'];
  return {
    writes,
    issue: new IssueApiKeyUseCase({
      actors: { findById: () => Promise.resolve(actor) },
      authorizer: { canManageApiKeys: (role) => role === 'admin' },
      clock: { now: () => now },
      codec: { generate: () => ({ plainText: 'cms_live_raw-key', keyHash: 'hashed-key', prefix: 'cms_live_raw' }) },
      ids: { next: () => ids.shift() ?? 'unexpected-id' },
      repository: {
        persistIssuedKey: (input) => { writes.push(input); return Promise.resolve(); },
        list: () => Promise.resolve([]),
        revoke: () => Promise.resolve(false)
      }
    })
  };
}

const command = { actorId: 'admin-1', actorIp: '127.0.0.1', name: 'Website integration' };

describe('IssueApiKeyUseCase', () => {
  it('rejects missing, inactive, and non-Admin actors without generating a key', async () => {
    await expect(makeUseCase(null).issue.execute(command)).rejects.toBeInstanceOf(ApiKeyActorNotFoundError);
    await expect(makeUseCase({ id: 'admin-1', role: 'admin', status: 'deactivated' }).issue.execute(command))
      .rejects.toBeInstanceOf(ApiKeyActorInactiveError);
    await expect(makeUseCase({ id: 'editor-1', role: 'editor', status: 'active' }).issue.execute(command))
      .rejects.toBeInstanceOf(IssueApiKeyForbiddenError);
  });

  it('returns the raw key once while persisting only its hash, prefix, and audit event', async () => {
    const { issue, writes } = makeUseCase();

    await expect(issue.execute(command)).resolves.toEqual({
      id: 'key-id', name: 'Website integration', key: 'cms_live_raw-key',
      prefix: 'cms_live_raw', createdAt: now
    });
    expect(writes).toEqual([{
      key: {
        id: 'key-id', name: 'Website integration', keyHash: 'hashed-key',
        prefix: 'cms_live_raw', createdBy: 'admin-1', createdAt: now
      },
      audit: {
        id: 'audit-id', actorId: 'admin-1', actorIp: '127.0.0.1', action: 'api_key.created',
        targetType: 'api_key', targetId: 'key-id', summary: 'Created API key: Website integration',
        occurredAt: now
      }
    }]);
    expect(JSON.stringify(writes)).not.toContain('cms_live_raw-key');
  });
});
