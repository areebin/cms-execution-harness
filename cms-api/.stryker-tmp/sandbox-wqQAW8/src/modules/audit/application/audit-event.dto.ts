// @ts-nocheck
import type { AuditMetadata } from '../domain/audit-event.js';
export type AuditEventDto = {
  id: string;
  occurredAt: Date;
  actorId: string;
  actorIp: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata: AuditMetadata;
};