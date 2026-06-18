import type {
  GetPublishedContentBySlug,
  GetPublishedContentBySlugCommand
} from '../ports/in/get-published-content-by-slug.port.js';
import type { Clock, PublicContentRepository } from '../ports/out/public-content-repository.port.js';
import type { PublicContentDto } from '../public-content.dto.js';
import { toPublicContentDto } from '../public-content.mapper.js';
import { currentPublishedVisibility } from '../public-content-visibility.js';

export class PublicContentNotFoundError extends Error {
  constructor() {
    super('Public content not found');
    this.name = 'PublicContentNotFoundError';
  }
}

type GetPublishedContentBySlugDependencies = {
  repository: PublicContentRepository;
  clock: Clock;
};

export class GetPublishedContentBySlugUseCase implements GetPublishedContentBySlug {
  constructor(private readonly dependencies: GetPublishedContentBySlugDependencies) {}

  async execute(command: GetPublishedContentBySlugCommand): Promise<PublicContentDto> {
    const record = await this.dependencies.repository.findBySlug({
      ...currentPublishedVisibility(this.dependencies.clock.now()),
      type: command.type,
      slug: command.slug
    });

    if (!record) {
      throw new PublicContentNotFoundError();
    }

    return toPublicContentDto(record);
  }
}
