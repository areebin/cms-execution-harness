import type {
  CreateDraft,
  CreateDraftCommand,
  CreateDraftResult
} from '../ports/in/create-draft.port.js';
import type {
  Clock,
  CreateDraftActorRepository,
  CreateDraftAuthorizer,
  DraftPersistence,
  UniqueIdGenerator
} from '../ports/out/create-draft-dependencies.port.js';
import { Content } from '../../domain/content.js';
import { Slug } from '../../domain/slug.js';

export class CreateDraftActorNotFoundError extends Error {
  constructor() {
    super('Draft actor not found');
    this.name = 'CreateDraftActorNotFoundError';
  }
}

export class CreateDraftActorInactiveError extends Error {
  constructor() {
    super('Draft actor is inactive');
    this.name = 'CreateDraftActorInactiveError';
  }
}

export class CreateDraftForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to create content');
    this.name = 'CreateDraftForbiddenError';
  }
}

export class CreateDraftSlugConflictError extends Error {
  constructor() {
    super('Content slug already exists');
    this.name = 'CreateDraftSlugConflictError';
  }
}

type CreateDraftDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: CreateDraftAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  persistence: DraftPersistence;
};

export class CreateDraftUseCase implements CreateDraft {
  constructor(private readonly dependencies: CreateDraftDependencies) {}

  async execute(command: CreateDraftCommand): Promise<CreateDraftResult> {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (!actor) {
      throw new CreateDraftActorNotFoundError();
    }
    if (actor.status !== 'active') {
      throw new CreateDraftActorInactiveError();
    }
    if (!this.dependencies.authorizer.canCreateContent(actor.role)) {
      throw new CreateDraftForbiddenError();
    }

    const slug = Slug.create(command.slug ?? command.title);
    if (await this.dependencies.persistence.slugExists(command.type, slug.value)) {
      throw new CreateDraftSlugConflictError();
    }

    const content = Content.createDraft({
      id: this.dependencies.ids.next(),
      type: command.type,
      title: command.title,
      authorId: actor.id,
      slug
    });
    const occurredAt = this.dependencies.clock.now();
    await this.dependencies.persistence.persist({
      content,
      version: {
        id: this.dependencies.ids.next(),
        editorId: actor.id,
        createdAt: occurredAt
      },
      audit: {
        id: this.dependencies.ids.next(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'content.created',
        targetType: 'content',
        targetId: content.id,
        summary: `Created ${content.type} draft: ${content.title}`,
        occurredAt
      }
    });

    return {
      id: content.id,
      type: content.type,
      title: content.title,
      slug: content.slug.value,
      status: content.status,
      authorId: content.authorId,
      revision: 1
    };
  }
}
