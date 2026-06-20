import type {
  PublishContent,
  PublishContentCommand,
  PublishContentResult
} from '../ports/in/publish-content.port.js';
import type {
  Clock,
  ContentRepository,
  DomainEventPublisher,
  PublishActorRepository,
  PublishContentAuthorizer,
  UniqueIdGenerator
} from '../ports/out/publish-content-dependencies.port.js';

export class ContentNotFoundError extends Error {
  constructor(contentId: string) {
    super(`Content not found: ${contentId}`);
    this.name = 'ContentNotFoundError';
  }
}

export class PublishActorNotFoundError extends Error {
  constructor(actorId: string) {
    super(`Publish actor not found: ${actorId}`);
    this.name = 'PublishActorNotFoundError';
  }
}

export class PublishActorInactiveError extends Error {
  constructor() {
    super('Publish actor is inactive');
    this.name = 'PublishActorInactiveError';
  }
}

export class PublishContentForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to publish content');
    this.name = 'PublishContentForbiddenError';
  }
}

export class PublishContentRevisionConflictError extends Error {
  constructor() {
    super('Content changed while it was being published');
    this.name = 'PublishContentRevisionConflictError';
  }
}

export type PublishContentUseCaseDependencies = {
  contents: ContentRepository;
  actors: PublishActorRepository;
  authorizer: PublishContentAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  events: DomainEventPublisher;
};

export class PublishContentUseCase implements PublishContent {
  constructor(private readonly dependencies: PublishContentUseCaseDependencies) {}

  async execute(command: PublishContentCommand): Promise<PublishContentResult> {
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (!actor) throw new PublishActorNotFoundError(command.actorId);
      if (actor.status !== 'active') throw new PublishActorInactiveError();

      const record = await this.dependencies.contents.findById(command.contentId);
      if (!record) throw new ContentNotFoundError(command.contentId);

      if (!this.dependencies.authorizer.canPublishContent(actor.role)) {
        throw new PublishContentForbiddenError();
      }

      const publishedAt = this.dependencies.clock.now();
      record.content.publish(publishedAt);
      const nextRevision = record.revision + 1;
      await this.dependencies.contents.persistPublication({
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: publishedAt
        },
        audit: {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: 'content.published',
          targetType: 'content',
          targetId: record.content.id,
          summary: `Published ${record.content.type}: ${record.content.title}`,
          occurredAt: publishedAt
        }
      });
      await this.dependencies.events.publishAll(record.content.pullDomainEvents());

      return {
        id: record.content.id,
        status: record.content.status,
        revision: nextRevision,
        publishedAt
      };
  }
}
