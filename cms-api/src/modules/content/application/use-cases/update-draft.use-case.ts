import type { CreateDraftActorRepository, Clock, UniqueIdGenerator } from '../ports/out/create-draft-dependencies.port.js';
import type {
  RichTextSanitizer,
  UpdateDraftAuthorizer,
  UpdateDraftRepository
} from '../ports/out/update-draft-dependencies.port.js';
import type {
  UpdateDraft,
  UpdateDraftCommand,
  UpdateDraftResult
} from '../ports/in/update-draft.port.js';
import { RichTextBody } from '../../domain/rich-text-body.js';
import { Slug } from '../../domain/slug.js';
import { SeoMetadata } from '../../domain/seo-metadata.js';

export class UpdateDraftActorNotFoundError extends Error {
  constructor() {
    super('Draft actor not found');
    this.name = 'UpdateDraftActorNotFoundError';
  }
}

export class UpdateDraftActorInactiveError extends Error {
  constructor() {
    super('Draft actor is inactive');
    this.name = 'UpdateDraftActorInactiveError';
  }
}

export class UpdateDraftNotFoundError extends Error {
  constructor() {
    super('Content draft not found');
    this.name = 'UpdateDraftNotFoundError';
  }
}

export class UpdateDraftForbiddenError extends Error {
  constructor() {
    super('Actor is not allowed to edit this content');
    this.name = 'UpdateDraftForbiddenError';
  }
}

export class UpdateDraftRevisionConflictError extends Error {
  constructor() {
    super('Content revision is stale');
    this.name = 'UpdateDraftRevisionConflictError';
  }
}

export class UpdateDraftSlugConflictError extends Error {
  constructor() {
    super('Content slug already exists');
    this.name = 'UpdateDraftSlugConflictError';
  }
}

type UpdateDraftDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: UpdateDraftAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  repository: UpdateDraftRepository;
  sanitizer: RichTextSanitizer;
};

export class UpdateDraftUseCase implements UpdateDraft {
  constructor(private readonly dependencies: UpdateDraftDependencies) {}

  async execute(command: UpdateDraftCommand): Promise<UpdateDraftResult> {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (!actor) {
      throw new UpdateDraftActorNotFoundError();
    }
    if (actor.status !== 'active') {
      throw new UpdateDraftActorInactiveError();
    }

    const record = await this.dependencies.repository.findById(command.contentId);
    if (!record) {
      throw new UpdateDraftNotFoundError();
    }
    if (
      !this.dependencies.authorizer.canEditContent({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })
    ) {
      throw new UpdateDraftForbiddenError();
    }
    if (record.revision !== command.revision) {
      throw new UpdateDraftRevisionConflictError();
    }

    const slug = Slug.create(command.slug);
    if (
      await this.dependencies.repository.slugExistsExcluding(
        record.content.type,
        slug.value,
        record.content.id
      )
    ) {
      throw new UpdateDraftSlugConflictError();
    }

    const body = this.toBody(command.body);
    const seo =
      command.seoTitle === undefined && command.seoDescription === undefined
        ? record.content.seo
        : SeoMetadata.create({
            title: command.seoTitle ?? record.content.seo?.title ?? '',
            description: command.seoDescription ?? record.content.seo?.description ?? ''
          });
    record.content.editDraft({
      title: command.title,
      slug,
      body,
      seo
    });
    const savedAt = this.dependencies.clock.now();
    const nextRevision = record.revision + 1;
    await this.dependencies.repository.persistUpdate({
      content: record.content,
      expectedRevision: record.revision,
      nextRevision,
      version: {
        id: this.dependencies.ids.next(),
        editorId: actor.id,
        versionNumber: nextRevision,
        createdAt: savedAt
      },
      audit: {
        id: this.dependencies.ids.next(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'content.updated',
        targetType: 'content',
        targetId: record.content.id,
        summary: `Updated ${record.content.type} draft: ${record.content.title}`,
        occurredAt: savedAt
      }
    });

    return { id: record.content.id, revision: nextRevision, savedAt };
  }

  private toBody(input: string): RichTextBody | null {
    if (input.trim().length === 0) {
      return null;
    }
    const sanitized = this.dependencies.sanitizer.sanitize(input).trim();
    return sanitized.length === 0 ? null : RichTextBody.create(sanitized);
  }
}
