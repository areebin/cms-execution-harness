import type {
  BrowseContentQuery,
  BrowseContentRepository,
  ContentBrowseActorRepository,
  ContentBrowseAuthorizer,
  ContentDetails,
  ContentSummary,
  ContentVersionSummary
} from '../ports/out/browse-content-dependencies.port.js';

export class ContentBrowseActorError extends Error {}
export class ContentBrowseForbiddenError extends Error {}
export class ContentBrowseNotFoundError extends Error {}

type Dependencies = {
  repository: BrowseContentRepository;
  actors: ContentBrowseActorRepository;
  authorizer: ContentBrowseAuthorizer;
};

export class BrowseContentUseCase {
  constructor(private readonly dependencies: Dependencies) {}

  async list(command: BrowseContentQuery & { actorId: string }): Promise<{ items: ContentSummary[]; total: number }> {
    const actor = await this.actor(command.actorId);
    const search = command.search?.trim().toLowerCase();
    return this.dependencies.repository.list({
      ...(search === undefined || search.length === 0 ? {} : { search }),
      ...(command.status === undefined ? {} : { status: command.status }),
      ...(command.type === undefined ? {} : { type: command.type }),
      ...(this.dependencies.authorizer.canReadAny(actor.role)
        ? (command.authorId === undefined ? {} : { authorId: command.authorId })
        : { authorId: actor.id }),
      ...(command.createdFrom === undefined ? {} : { createdFrom: command.createdFrom }),
      ...(command.createdTo === undefined ? {} : { createdTo: command.createdTo }),
      page: command.page,
      pageSize: command.pageSize
    });
  }

  async get(actorId: string, contentId: string): Promise<ContentDetails> {
    const actor = await this.actor(actorId);
    const content = await this.dependencies.repository.findById(contentId);
    if (content === null) throw new ContentBrowseNotFoundError();
    if (!this.dependencies.authorizer.canReadAny(actor.role) && content.authorId !== actor.id) {
      throw new ContentBrowseForbiddenError();
    }
    return content;
  }

  async versions(actorId: string, contentId: string): Promise<ContentVersionSummary[]> {
    await this.get(actorId, contentId);
    return this.dependencies.repository.listVersions(contentId);
  }

  private async actor(actorId: string) {
    const actor = await this.dependencies.actors.findById(actorId);
    if (actor === null || actor.status !== 'active') throw new ContentBrowseActorError();
    return actor;
  }
}
