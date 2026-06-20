// @ts-nocheck
import type { PublicContentDto } from '../../public-content.dto.js';
import type { PublicContentType } from '../out/public-content-repository.port.js';
export type GetPublishedContentBySlugCommand = {
  type: PublicContentType;
  slug: string;
};
export interface GetPublishedContentBySlug {
  execute(command: GetPublishedContentBySlugCommand): Promise<PublicContentDto>;
}