// @ts-nocheck
import type { PublicContentDto } from '../../public-content.dto.js';
import type { PublicContentType } from '../out/public-content-repository.port.js';
export type ListPublishedContentCommand = {
  type?: PublicContentType;
};
export interface ListPublishedContent {
  execute(command: ListPublishedContentCommand): Promise<PublicContentDto[]>;
}