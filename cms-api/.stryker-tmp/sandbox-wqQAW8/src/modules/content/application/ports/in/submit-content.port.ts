// @ts-nocheck
import type { ContentStatus } from '../../../domain/content-types.js';
export type SubmitContentCommand = {
  actorId: string;
  actorIp: string;
  contentId: string;
  revision: number;
};
export type SubmitContentResult = {
  id: string;
  status: ContentStatus;
  revision: number;
  submittedAt: Date;
};
export interface SubmitContent {
  execute(command: SubmitContentCommand): Promise<SubmitContentResult>;
}