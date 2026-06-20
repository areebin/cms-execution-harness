// @ts-nocheck
import type { ContentType } from '../../../domain/content-types.js';
import type { Content } from '../../../domain/content.js';
export type CreateDraftActor = {
  id: string;
  role: string;
  status: 'active' | 'deactivated';
};
export interface CreateDraftActorRepository {
  findById(id: string): Promise<CreateDraftActor | null>;
}
export interface CreateDraftAuthorizer {
  canCreateContent(role: string): boolean;
}
export type PersistDraftInput = {
  content: Content;
  version: {
    id: string;
    editorId: string;
    createdAt: Date;
  };
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'content.created';
    targetType: 'content';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};
export interface DraftPersistence {
  slugExists(type: ContentType, slug: string): Promise<boolean>;
  persist(input: PersistDraftInput): Promise<void>;
}
export interface UniqueIdGenerator {
  next(): string;
}
export interface Clock {
  now(): Date;
}