import type {
  DeleteMedia,
  DeleteMediaCommand,
  ListMedia,
  ListMediaCommand,
  UpdateMediaMetadata,
  UpdateMediaMetadataCommand
} from '../ports/in/manage-media.port.js';
import type {
  AuthorizedMediaManagementDependencies,
  DeleteMediaDependencies,
  MediaManagementDependencies,
  StoredMedia
} from '../ports/out/media-management-dependencies.port.js';

export class MediaManagementActorError extends Error {}
export class MediaManagementForbiddenError extends Error {}
export class MediaNotFoundError extends Error {}
export class MediaReferencedError extends Error {}
export class MediaMetadataInvalidError extends Error {}

export class ListMediaUseCase implements ListMedia {
  constructor(private readonly dependencies: MediaManagementDependencies) {}

  async execute(command: ListMediaCommand): Promise<{ items: StoredMedia[]; total: number }> {
    await requireActiveActor(this.dependencies, command.actorId);
    const search = normalized(command.search);
    return this.dependencies.repository.list({
      ...(search === undefined ? {} : { search }),
      ...(command.uploadedBy === undefined ? {} : { uploadedBy: command.uploadedBy }),
      ...(command.uploadedFrom === undefined ? {} : { uploadedFrom: command.uploadedFrom }),
      ...(command.uploadedTo === undefined ? {} : { uploadedTo: command.uploadedTo }),
      page: command.page,
      pageSize: command.pageSize
    });
  }
}

export class UpdateMediaMetadataUseCase implements UpdateMediaMetadata {
  constructor(private readonly dependencies: AuthorizedMediaManagementDependencies) {}

  async execute(command: UpdateMediaMetadataCommand): Promise<StoredMedia> {
    const actor = await requireActiveActor(this.dependencies, command.actorId);
    const media = await requireMedia(this.dependencies, command.mediaId);
    if (!this.dependencies.authorizer.canManageMedia({
      role: actor.role, actorId: actor.id, uploadedBy: media.uploadedBy
    })) throw new MediaManagementForbiddenError();
    const altText = command.altText.trim();
    const caption = command.caption.trim();
    if (altText.length > 500 || caption.length > 2000) throw new MediaMetadataInvalidError();
    return this.dependencies.repository.updateMetadata(media.id, { altText, caption });
  }
}

export class DeleteMediaUseCase implements DeleteMedia {
  constructor(private readonly dependencies: DeleteMediaDependencies) {}

  async execute(command: DeleteMediaCommand): Promise<void> {
    const actor = await requireActiveActor(this.dependencies, command.actorId);
    const media = await requireMedia(this.dependencies, command.mediaId);
    if (!this.dependencies.authorizer.canManageMedia({
      role: actor.role, actorId: actor.id, uploadedBy: media.uploadedBy
    })) throw new MediaManagementForbiddenError();
    const references = await this.dependencies.repository.countContentReferences(media.id);
    if (references > 0 && !(command.force && this.dependencies.authorizer.canForceDeleteMedia(actor.role))) {
      throw new MediaReferencedError();
    }
    const now = this.dependencies.clock.now();
    await this.dependencies.repository.delete({
      mediaId: media.id,
      deletedAt: now,
      audit: {
        id: this.dependencies.ids.nextId(),
        actorId: actor.id,
        actorIp: command.actorIp,
        action: 'media.deleted',
        targetType: 'media',
        targetId: media.id,
        summary: `Deleted media: ${media.filename}`,
        occurredAt: now
      }
    });
  }
}

async function requireActiveActor(dependencies: MediaManagementDependencies, actorId: string) {
  const actor = await dependencies.actors.findById(actorId);
  if (actor === null || actor.status !== 'active') throw new MediaManagementActorError();
  return actor;
}

async function requireMedia(dependencies: MediaManagementDependencies, mediaId: string) {
  const media = await dependencies.repository.findById(mediaId);
  if (media === null) throw new MediaNotFoundError();
  return media;
}

function normalized(value: string | undefined): string | undefined {
  const result = value?.trim().toLowerCase();
  return result === undefined || result.length === 0 ? undefined : result;
}
