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
  TransactionRunner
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

export class PublishContentForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to publish content');
    this.name = 'PublishContentForbiddenError';
  }
}

export type PublishContentUseCaseDependencies = {
  contents: ContentRepository;
  actors: PublishActorRepository;
  authorizer: PublishContentAuthorizer;
  clock: Clock;
  events: DomainEventPublisher;
  tx: TransactionRunner;
};

export class PublishContentUseCase implements PublishContent {
  constructor(private readonly dependencies: PublishContentUseCaseDependencies) {}

  execute(command: PublishContentCommand): Promise<PublishContentResult> {
    return this.dependencies.tx.run(async () => {
      const [content, actor] = await Promise.all([
        this.dependencies.contents.findById(command.contentId),
        this.dependencies.actors.findById(command.actorId)
      ]);

      if (!content) {
        throw new ContentNotFoundError(command.contentId);
      }

      if (!actor) {
        throw new PublishActorNotFoundError(command.actorId);
      }

      if (!this.dependencies.authorizer.canPublishContent(actor.role)) {
        throw new PublishContentForbiddenError();
      }

      const publishedAt = this.dependencies.clock.now();
      content.publish(publishedAt);
      await this.dependencies.contents.save(content);
      await this.dependencies.events.publishAll(content.pullDomainEvents());

      return {
        contentId: content.id,
        status: content.status,
        publishedAt
      };
    });
  }
}
