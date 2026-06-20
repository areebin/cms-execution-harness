import type {
  IssueApiKey,
  IssueApiKeyCommand,
  IssueApiKeyResult
} from '../ports/in/issue-api-key.port.js';
import type {
  ApiKeyActorRepository,
  ApiKeyAuthorizer,
  ApiKeyClock,
  ApiKeyCodec,
  ApiKeyIdGenerator,
  ApiKeyRepository
} from '../ports/out/api-key-dependencies.port.js';

export class ApiKeyActorNotFoundError extends Error {
  constructor() {
    super('API key actor not found');
    this.name = 'ApiKeyActorNotFoundError';
  }
}

export class ApiKeyActorInactiveError extends Error {
  constructor() {
    super('API key actor is inactive');
    this.name = 'ApiKeyActorInactiveError';
  }
}

export class IssueApiKeyForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to manage API keys');
    this.name = 'IssueApiKeyForbiddenError';
  }
}

type IssueApiKeyDependencies = {
  actors: ApiKeyActorRepository;
  authorizer: ApiKeyAuthorizer;
  clock: ApiKeyClock;
  codec: Pick<ApiKeyCodec, 'generate'>;
  ids: ApiKeyIdGenerator;
  repository: ApiKeyRepository;
};

export class IssueApiKeyUseCase implements IssueApiKey {
  constructor(private readonly dependencies: IssueApiKeyDependencies) {}

  async execute(command: IssueApiKeyCommand): Promise<IssueApiKeyResult> {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (actor === null) throw new ApiKeyActorNotFoundError();
    if (actor.status !== 'active') throw new ApiKeyActorInactiveError();
    if (!this.dependencies.authorizer.canManageApiKeys(actor.role)) {
      throw new IssueApiKeyForbiddenError();
    }

    const issued = this.dependencies.codec.generate();
    const id = this.dependencies.ids.next();
    const auditId = this.dependencies.ids.next();
    const createdAt = this.dependencies.clock.now();
    await this.dependencies.repository.persistIssuedKey({
      key: {
        id,
        name: command.name,
        keyHash: issued.keyHash,
        prefix: issued.prefix,
        createdBy: actor.id,
        createdAt
      },
      audit: {
        id: auditId,
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'api_key.created',
        targetType: 'api_key',
        targetId: id,
        summary: `Created API key: ${command.name}`,
        occurredAt: createdAt
      }
    });

    return {
      id,
      name: command.name,
      key: issued.plainText,
      prefix: issued.prefix,
      createdAt
    };
  }
}
