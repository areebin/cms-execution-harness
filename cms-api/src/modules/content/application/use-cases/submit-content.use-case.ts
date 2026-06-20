import type { Clock, CreateDraftActorRepository, UniqueIdGenerator } from '../ports/out/create-draft-dependencies.port.js';
import type {
  SubmitContentAuthorizer,
  SubmitContentRepository
} from '../ports/out/submit-content-dependencies.port.js';
import type {
  SubmitContent,
  SubmitContentCommand,
  SubmitContentResult
} from '../ports/in/submit-content.port.js';

export class SubmitContentActorNotFoundError extends Error {
  constructor() {
    super('Submit actor not found');
    this.name = 'SubmitContentActorNotFoundError';
  }
}

export class SubmitContentActorInactiveError extends Error {
  constructor() {
    super('Submit actor is inactive');
    this.name = 'SubmitContentActorInactiveError';
  }
}

export class SubmitContentNotFoundError extends Error {
  constructor() {
    super('Content draft not found');
    this.name = 'SubmitContentNotFoundError';
  }
}

export class SubmitContentForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to submit this content');
    this.name = 'SubmitContentForbiddenError';
  }
}

export class SubmitContentRevisionConflictError extends Error {
  constructor() {
    super('Content revision is stale');
    this.name = 'SubmitContentRevisionConflictError';
  }
}

type SubmitContentDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: SubmitContentAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  repository: SubmitContentRepository;
};

export class SubmitContentUseCase implements SubmitContent {
  constructor(private readonly dependencies: SubmitContentDependencies) {}

  async execute(command: SubmitContentCommand): Promise<SubmitContentResult> {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (!actor) {
      throw new SubmitContentActorNotFoundError();
    }
    if (actor.status !== 'active') {
      throw new SubmitContentActorInactiveError();
    }
    const record = await this.dependencies.repository.findById(command.contentId);
    if (!record) {
      throw new SubmitContentNotFoundError();
    }
    if (
      !this.dependencies.authorizer.canSubmitForReview({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })
    ) {
      throw new SubmitContentForbiddenError();
    }
    if (record.revision !== command.revision) {
      throw new SubmitContentRevisionConflictError();
    }

    record.content.submitForReview();
    const submittedAt = this.dependencies.clock.now();
    const nextRevision = record.revision + 1;
    await this.dependencies.repository.persistSubmission({
      content: record.content,
      expectedRevision: record.revision,
      nextRevision,
      version: {
        id: this.dependencies.ids.next(),
        editorId: actor.id,
        versionNumber: nextRevision,
        createdAt: submittedAt
      },
      audit: {
        id: this.dependencies.ids.next(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'content.submitted',
        targetType: 'content',
        targetId: record.content.id,
        summary: `Submitted ${record.content.type} for review: ${record.content.title}`,
        occurredAt: submittedAt
      }
    });

    return {
      id: record.content.id,
      status: record.content.status,
      revision: nextRevision,
      submittedAt
    };
  }
}
