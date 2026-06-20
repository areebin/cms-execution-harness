// @ts-nocheck
import type { ContentStatus, ContentType } from '../../../domain/content-types.js';
export type CreateDraftCommand = {
  actorId: string;
  actorIp: string;
  type: ContentType;
  title: string;
  slug?: string;
};
export type CreateDraftResult = {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  status: ContentStatus;
  authorId: string;
  revision: 1;
};
export interface CreateDraft {
  execute(command: CreateDraftCommand): Promise<CreateDraftResult>;
}