// @ts-nocheck
import type { ContentStatus } from '../../../domain/content-types.js';
export type PublishContentCommand = {
  contentId: string;
  actorId: string;
  actorIp: string;
};
export type PublishContentResult = {
  id: string;
  status: ContentStatus;
  revision: number;
  publishedAt: Date;
};
export interface PublishContent {
  execute(command: PublishContentCommand): Promise<PublishContentResult>;
}