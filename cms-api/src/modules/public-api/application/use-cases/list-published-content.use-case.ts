import type {
  ListPublishedContent,
  ListPublishedContentCommand
} from '../ports/in/list-published-content.port.js';
import type { Clock, PublicContentRepository } from '../ports/out/public-content-repository.port.js';
import type { PublicContentDto } from '../public-content.dto.js';
import { toPublicContentDto } from '../public-content.mapper.js';
import { currentPublishedVisibility } from '../public-content-visibility.js';

type ListPublishedContentDependencies = {
  repository: PublicContentRepository;
  clock: Clock;
};

export class ListPublishedContentUseCase implements ListPublishedContent {
  constructor(private readonly dependencies: ListPublishedContentDependencies) {}

  async execute(command: ListPublishedContentCommand): Promise<PublicContentDto[]> {
    const records = await this.dependencies.repository.list(
      currentPublishedVisibility(this.dependencies.clock.now(), command.type)
    );

    return records.map(toPublicContentDto);
  }
}
