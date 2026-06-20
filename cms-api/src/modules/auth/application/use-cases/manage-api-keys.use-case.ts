import type { ListApiKeys, RevokeApiKey } from '../ports/in/manage-api-keys.port.js';
import type {
  ApiKeyActor,
  ApiKeyActorRepository,
  ApiKeyAuthorizer,
  ApiKeyClock,
  ApiKeyIdGenerator,
  ApiKeyListRecord,
  ApiKeyRepository
} from '../ports/out/api-key-dependencies.port.js';
import {
  ApiKeyActorInactiveError,
  ApiKeyActorNotFoundError,
  IssueApiKeyForbiddenError
} from './issue-api-key.use-case.js';

export class ApiKeyNotFoundError extends Error {
  constructor() {
    super('API key not found or already revoked');
    this.name = 'ApiKeyNotFoundError';
  }
}

type AuthorizationDependencies = {
  actors: ApiKeyActorRepository;
  authorizer: ApiKeyAuthorizer;
};

type ManagementDependencies = AuthorizationDependencies & {
  clock: ApiKeyClock;
  ids: ApiKeyIdGenerator;
  repository: ApiKeyRepository;
};

export class ListApiKeysUseCase implements ListApiKeys {
  constructor(private readonly dependencies: ManagementDependencies) {}

  async execute(command: { actorId: string }): Promise<ApiKeyListRecord[]> {
    await requireAdmin(command.actorId, this.dependencies);
    return this.dependencies.repository.list();
  }
}

export class RevokeApiKeyUseCase implements RevokeApiKey {
  constructor(private readonly dependencies: ManagementDependencies) {}

  async execute(command: {
    actorId: string;
    actorIp: string;
    keyId: string;
  }): Promise<{ id: string; revokedAt: Date }> {
    const actor = await requireAdmin(command.actorId, this.dependencies);
    const revokedAt = this.dependencies.clock.now();
    const revoked = await this.dependencies.repository.revoke({
      keyId: command.keyId,
      revokedAt,
      audit: {
        id: this.dependencies.ids.next(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'api_key.revoked',
        targetType: 'api_key',
        targetId: command.keyId,
        summary: `Revoked API key: ${command.keyId}`,
        occurredAt: revokedAt
      }
    });
    if (!revoked) throw new ApiKeyNotFoundError();
    return { id: command.keyId, revokedAt };
  }
}

async function requireAdmin(
  actorId: string,
  dependencies: AuthorizationDependencies
): Promise<ApiKeyActor> {
  const actor = await dependencies.actors.findById(actorId);
  if (actor === null) throw new ApiKeyActorNotFoundError();
  if (actor.status !== 'active') throw new ApiKeyActorInactiveError();
  if (!dependencies.authorizer.canManageApiKeys(actor.role)) throw new IssueApiKeyForbiddenError();
  return actor;
}
