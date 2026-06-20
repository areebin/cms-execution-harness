// @ts-nocheck
import type { AuditEvent } from '../../../domain/audit-event.js';
export type AuditListCriteria = {
  actorId?: string;
  action?: string;
  targetType?: string;
  from?: Date;
  to?: Date;
};
export interface AuditEventRepository {
  append(event: AuditEvent): Promise<void>;
  list(criteria: AuditListCriteria): Promise<AuditEvent[]>;
}
export interface IdGenerator {
  nextId(): string;
}
export interface Clock {
  now(): Date;
}