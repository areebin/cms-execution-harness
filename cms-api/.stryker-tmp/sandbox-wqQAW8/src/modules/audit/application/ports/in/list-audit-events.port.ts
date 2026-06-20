// @ts-nocheck
import type { AuditEventDto } from '../../audit-event.dto.js';
import type { AuditListCriteria } from '../out/audit-event-repository.port.js';
export type ListAuditEventsCommand = AuditListCriteria;
export interface ListAuditEvents {
  execute(command: ListAuditEventsCommand): Promise<AuditEventDto[]>;
}