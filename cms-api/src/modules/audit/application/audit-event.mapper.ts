import type { AuditEvent } from '../domain/audit-event.js';
import type { AuditEventDto } from './audit-event.dto.js';

export function toAuditEventDto(event: AuditEvent): AuditEventDto {
  return {
    id: event.id,
    occurredAt: event.occurredAt,
    actorId: event.actorId,
    actorIp: event.actorIp,
    action: event.action,
    targetType: event.targetType,
    targetId: event.targetId,
    summary: event.summary,
    metadata: event.metadata
  };
}
