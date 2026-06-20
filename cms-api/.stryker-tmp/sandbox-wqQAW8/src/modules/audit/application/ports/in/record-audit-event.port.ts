// @ts-nocheck
import type { AuditMetadata } from '../../../domain/audit-event.js';
export type RecordAuditEventCommand = {
  actorId: string;
  actorIp: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata?: AuditMetadata;
};
export type RecordAuditEventResult = {
  auditEventId: string;
  occurredAt: Date;
};
export interface RecordAuditEvent {
  execute(command: RecordAuditEventCommand): Promise<RecordAuditEventResult>;
}