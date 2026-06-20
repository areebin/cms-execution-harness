// @ts-nocheck
import type { Content, ContentDomainEvent } from '../../../domain/content.js';
export type PublishActor = {
  id: string;
  role: string;
};
export interface ContentRepository {
  findById(id: string): Promise<Content | null>;
  save(content: Content): Promise<void>;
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
export interface DomainEventPublisher {
  publishAll(events: ContentDomainEvent[]): Promise<void>;
}
export interface TransactionRunner {
  run<T>(work: () => Promise<T>): Promise<T>;
}