// @ts-nocheck
import type { Content } from '../../../domain/content.js';
export type PersistContentSubmissionInput = {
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
    action: 'content.submitted';
    targetType: 'content';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};
export interface SubmitContentRepository {
  findById(id: string): Promise<{
    content: Content;
    revision: number;
  } | null>;
  persistSubmission(input: PersistContentSubmissionInput): Promise<void>;
}
export interface SubmitContentAuthorizer {
  canSubmitForReview(decision: {
    role: string;
    actorId: string;
    authorId: string;
  }): boolean;
}