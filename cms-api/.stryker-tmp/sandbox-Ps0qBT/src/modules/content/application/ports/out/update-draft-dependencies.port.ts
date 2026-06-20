// @ts-nocheck
import type { ContentType } from '../../../domain/content-types.js';
import type { Content } from '../../../domain/content.js';
export type EditableContentRecord = {
  content: Content;
  revision: number;
};
export type PersistDraftUpdateInput = {
  content: Content;
  expectedRevision: number;
  nextRevision: number;
  version: {
    id: string;
    editorId: string;
    versionNumber: number;
    createdAt: Date;
  };
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'content.updated';
    targetType: 'content';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};
export interface UpdateDraftRepository {
  findById(id: string): Promise<EditableContentRecord | null>;
  slugExistsExcluding(type: ContentType, slug: string, contentId: string): Promise<boolean>;
  persistUpdate(input: PersistDraftUpdateInput): Promise<void>;
}
export interface UpdateDraftAuthorizer {
  canEditContent(decision: {
    role: string;
    actorId: string;
    authorId: string;
  }): boolean;
}
export interface RichTextSanitizer {
  sanitize(body: string): string;
}