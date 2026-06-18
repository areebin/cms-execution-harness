import { toAuditEventDto } from '../audit-event.mapper.js';
import type { AuditEventDto } from '../audit-event.dto.js';
import type { ListAuditEvents, ListAuditEventsCommand } from '../ports/in/list-audit-events.port.js';
import type { AuditEventRepository } from '../ports/out/audit-event-repository.port.js';

type ListAuditEventsDependencies = {
  repository: AuditEventRepository;
};

export class ListAuditEventsUseCase implements ListAuditEvents {
  constructor(private readonly dependencies: ListAuditEventsDependencies) {}

  async execute(command: ListAuditEventsCommand): Promise<AuditEventDto[]> {
    const events = await this.dependencies.repository.list(command);

    return events.map(toAuditEventDto);
  }
}
