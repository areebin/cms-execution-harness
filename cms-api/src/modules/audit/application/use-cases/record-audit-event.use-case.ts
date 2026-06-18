import { AuditEvent } from '../../domain/audit-event.js';
import type {
  RecordAuditEvent,
  RecordAuditEventCommand,
  RecordAuditEventResult
} from '../ports/in/record-audit-event.port.js';
import type { AuditEventRepository, Clock, IdGenerator } from '../ports/out/audit-event-repository.port.js';

type RecordAuditEventDependencies = {
  repository: AuditEventRepository;
  ids: IdGenerator;
  clock: Clock;
};

export class RecordAuditEventUseCase implements RecordAuditEvent {
  constructor(private readonly dependencies: RecordAuditEventDependencies) {}

  async execute(command: RecordAuditEventCommand): Promise<RecordAuditEventResult> {
    const occurredAt = this.dependencies.clock.now();
    const auditEventId = this.dependencies.ids.nextId();
    const event = AuditEvent.create({
      id: auditEventId,
      occurredAt,
      actorId: command.actorId,
      actorIp: command.actorIp,
      action: command.action,
      targetType: command.targetType,
      targetId: command.targetId,
      summary: command.summary,
      ...(command.metadata === undefined ? {} : { metadata: command.metadata })
    });

    await this.dependencies.repository.append(event);

    return {
      auditEventId,
      occurredAt
    };
  }
}
