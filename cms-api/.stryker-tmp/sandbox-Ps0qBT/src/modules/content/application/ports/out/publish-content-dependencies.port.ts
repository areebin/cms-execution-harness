// @ts-nocheck
import type { Content, ContentDomainEvent } from '../../../domain/content.js';
export type PublishActor = {
  id: string;
  role: string;
  status: string;
};
export type PersistContentPublicationInput = {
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
    action: 'content.published';
    targetType: 'content';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};
export interface ContentRepository {
  findById(id: string): Promise<{
    content: Content;
    revision: number;
  } | null>;
  persistPublication(input: PersistContentPublicationInput): Promise<void>;
}
export interface PublishActorRepository {
  findById(id: string): Promise<PublishActor | null>;
}
export interface PublishContentAuthorizer {
  canPublishContent(role: string): boolean;
}
export interface Clock {
  now(): Date;
}
export interface UniqueIdGenerator {
  next(): string;
}
export interface DomainEventPublisher {
  publishAll(events: ContentDomainEvent[]): Promise<void>;
}