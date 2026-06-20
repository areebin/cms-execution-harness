import type {
  ContentLifecycleAction,
  ContentLifecycleActorRepository,
  ContentLifecycleAuthorizer,
  ContentLifecycleRepository
} from '../ports/out/manage-content-lifecycle-dependencies.port.js';

export class ContentLifecycleActorError extends Error {}
export class ContentLifecycleForbiddenError extends Error {}
export class ContentLifecycleNotFoundError extends Error {}

export type ManageContentLifecycleCommand = {
  actorId: string;
  actorIp: string;
  contentId: string;
  action: ContentLifecycleAction;
  scheduledAt?: Date;
};

type Dependencies = {
  repository: ContentLifecycleRepository;
  actors: ContentLifecycleActorRepository;
  authorizer: ContentLifecycleAuthorizer;
  ids: { nextId(): string };
  clock: { now(): Date };
};

export class ManageContentLifecycleUseCase {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: ManageContentLifecycleCommand) {
    const actor = await this.dependencies.actors.findById(command.actorId);
    if (actor === null || actor.status !== 'active') throw new ContentLifecycleActorError();
    if (!this.dependencies.authorizer.canManageLifecycle(actor.role)) throw new ContentLifecycleForbiddenError();
    const record = await this.dependencies.repository.findById(command.contentId);
    if (record === null) throw new ContentLifecycleNotFoundError();
    const now = this.dependencies.clock.now();
    switch (command.action) {
      case 'reject': record.content.rejectReview(); break;
      case 'unpublish': record.content.unpublish(); break;
      case 'archive': record.content.archive(); break;
      case 'reopen': record.content.reopenDraft(); break;
      case 'schedule': {
        if (command.scheduledAt === undefined) throw new Error('Schedule timestamp is required');
        record.content.validateSchedule(command.scheduledAt, now);
        break;
      }
      case 'delete': break;
    }
    const nextRevision = record.revision + 1;
    await this.dependencies.repository.persist({
      content: record.content,
      action: command.action,
      ...(command.scheduledAt === undefined ? {} : { scheduledAt: command.scheduledAt }),
      expectedRevision: record.revision,
      nextRevision,
      version: {
        id: this.dependencies.ids.nextId(), editorId: actor.id,
        versionNumber: nextRevision, createdAt: now
      },
      audit: {
        id: this.dependencies.ids.nextId(), actorId: actor.id, actorIp: command.actorIp,
        action: `content.${command.action === 'schedule' ? 'scheduled' : `${command.action}d`}`,
        targetType: 'content', targetId: record.content.id,
        summary: `${command.action} content: ${record.content.title}`,
        occurredAt: now
      }
    });
    return {
      id: record.content.id,
      status: record.content.status,
      revision: nextRevision,
      ...(command.scheduledAt === undefined ? {} : { scheduledAt: command.scheduledAt })
    };
  }
}
