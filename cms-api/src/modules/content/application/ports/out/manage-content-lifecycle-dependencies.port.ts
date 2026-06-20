import type { Content } from '../../../domain/content.js';

export type ContentLifecycleAction = 'reject' | 'unpublish' | 'archive' | 'reopen' | 'schedule' | 'delete';

export type PersistContentLifecycleInput = {
  content: Content;
  action: ContentLifecycleAction;
  scheduledAt?: Date;
  expectedRevision: number;
  nextRevision: number;
  version: { id: string; editorId: string; versionNumber: number; createdAt: Date };
  audit: {
    id: string; actorId: string; actorIp: string; action: string;
    targetType: 'content'; targetId: string; summary: string; occurredAt: Date;
  };
};

export interface ContentLifecycleRepository {
  findById(contentId: string): Promise<{ content: Content; revision: number } | null>;
  persist(input: PersistContentLifecycleInput): Promise<void>;
}

export interface ContentLifecycleActorRepository {
  findById(actorId: string): Promise<{ id: string; role: string; status: string } | null>;
}

export interface ContentLifecycleAuthorizer {
  canManageLifecycle(role: string): boolean;
}
