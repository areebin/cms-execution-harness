import type { PublicContentDto } from '../../public-content.dto.js';
import type { PublicContentType } from '../out/public-content-repository.port.js';

export type ListPublishedContentCommand = {
  type?: PublicContentType;
  page: number;
  pageSize: number;
};

export type ListPublishedContentResult = {
  data: PublicContentDto[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
};

export interface ListPublishedContent {
  execute(command: ListPublishedContentCommand): Promise<ListPublishedContentResult>;
}
