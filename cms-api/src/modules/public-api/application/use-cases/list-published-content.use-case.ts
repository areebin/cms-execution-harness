import type {
  ListPublishedContent,
  ListPublishedContentCommand,
  ListPublishedContentResult
} from '../ports/in/list-published-content.port.js';
import type { Clock, PublicContentRepository } from '../ports/out/public-content-repository.port.js';
import { toPublicContentDto } from '../public-content.mapper.js';
import { currentPublishedVisibility } from '../public-content-visibility.js';

type ListPublishedContentDependencies = {
  repository: PublicContentRepository;
  clock: Clock;
};

export class ListPublishedContentUseCase implements ListPublishedContent {
  constructor(private readonly dependencies: ListPublishedContentDependencies) {}

  async execute(command: ListPublishedContentCommand): Promise<ListPublishedContentResult> {
    const result = await this.dependencies.repository.list(
      currentPublishedVisibility(this.dependencies.clock.now(), command.type),
      { offset: (command.page - 1) * command.pageSize, limit: command.pageSize }
    );

    return {
      data: result.records.map(toPublicContentDto),
      pagination: {
        page: command.page,
        pageSize: command.pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / command.pageSize)
      }
    };
  }
}
