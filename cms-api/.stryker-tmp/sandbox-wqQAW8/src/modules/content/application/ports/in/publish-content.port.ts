// @ts-nocheck
import type { ContentStatus } from '../../../domain/content-types.js';
export type PublishContentCommand = {
  contentId: string;
  actorId: string;
};
export type PublishContentResult = {
  contentId: string;
  status: ContentStatus;
  publishedAt: Date;
};
export interface PublishContent {
  execute(command: PublishContentCommand): Promise<PublishContentResult>;
}