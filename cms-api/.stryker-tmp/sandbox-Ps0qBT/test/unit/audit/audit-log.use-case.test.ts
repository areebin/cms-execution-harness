// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { AuditEvent } from '../../../src/modules/audit/domain/audit-event.js';
import { ListAuditEventsUseCase } from '../../../src/modules/audit/application/use-cases/list-audit-events.use-case.js';
import { RecordAuditEventUseCase } from '../../../src/modules/audit/application/use-cases/record-audit-event.use-case.js';
import type {
  AuditEventRepository,
  AuditListCriteria,
  Clock,
  IdGenerator
} from '../../../src/modules/audit/application/ports/out/audit-event-repository.port.js';

const now = new Date('2026-06-17T13:30:00.000Z');

class FakeClock implements Clock {
  now(): Date {
    return now;
  }
}

class SequenceIdGenerator implements IdGenerator {
  constructor(private readonly ids: string[]) {}

  nextId(): string {
    const next = this.ids.shift();
    if (!next) {
      throw new Error('No fake id configured');
    }
    return next;
  }
}

class AppendOnlyAuditRepository implements AuditEventRepository {
  readonly events: AuditEvent[] = [];

  append(event: AuditEvent): Promise<void> {
    this.events.push(event);
    return Promise.resolve();
  }

  list(criteria: AuditListCriteria): Promise<AuditEvent[]> {
    return Promise.resolve(
      this.events.filter(
        (event) =>
          (criteria.actorId === undefined || event.actorId === criteria.actorId) &&
          (criteria.action === undefined || event.action === criteria.action) &&
          (criteria.targetType === undefined || event.targetType === criteria.targetType) &&
          (criteria.from === undefined || event.occurredAt >= criteria.from) &&
          (criteria.to === undefined || event.occurredAt <= criteria.to)
      )
    );
  }
}

function makeUseCases(repository = new AppendOnlyAuditRepository()) {
  return {
    repository,
    record: new RecordAuditEventUseCase({
      repository,
      ids: new SequenceIdGenerator(['audit-1', 'audit-2']),
      clock: new FakeClock()
    }),
    list: new ListAuditEventsUseCase({ repository })
  };
}

describe('audit log use cases', () => {
  it('records immutable audit events by appending only', async () => {
    const { record, repository } = makeUseCases();
    const metadata = { oldStatus: 'in_review', newStatus: 'published' };

    const result = await record.execute({
      actorId: 'editor-1',
      actorIp: '203.0.113.10',
      action: 'content.published',
      targetType: 'content',
      targetId: 'content-1',
      summary: 'Published article',
      metadata
    });
    metadata.newStatus = 'mutated-after-record';

    expect(result).toEqual({ auditEventId: 'audit-1', occurredAt: now });
    expect(repository.events).toHaveLength(1);
    expect(repository.events[0]).toEqual(
      AuditEvent.create({
        id: 'audit-1',
        occurredAt: now,
        actorId: 'editor-1',
        actorIp: '203.0.113.10',
        action: 'content.published',
        targetType: 'content',
        targetId: 'content-1',
        summary: 'Published article',
        metadata: { oldStatus: 'in_review', newStatus: 'published' }
      })
    );
    expect(Object.isFrozen(repository.events[0])).toBe(true);
    expect(Object.isFrozen(repository.events[0]?.metadata)).toBe(true);
    expect('update' in repository).toBe(false);
    expect('delete' in repository).toBe(false);
  });

  it('lists audit events through a read-only use case with filters', async () => {
    const { record, list } = makeUseCases();
    await record.execute({
      actorId: 'editor-1',
      actorIp: '203.0.113.10',
      action: 'content.published',
      targetType: 'content',
      targetId: 'content-1',
      summary: 'Published article'
    });
    await record.execute({
      actorId: 'admin-1',
      actorIp: '203.0.113.11',
      action: 'auth.login.failed',
      targetType: 'user',
      targetId: 'user-1',
      summary: 'Failed login recorded explicitly'
    });

    const result = await list.execute({
      actorId: 'admin-1',
      action: 'auth.login.failed',
      targetType: 'user',
      from: new Date('2026-06-17T13:00:00.000Z'),
      to: new Date('2026-06-17T14:00:00.000Z')
    });

    expect(result).toEqual([
      {
        id: 'audit-2',
        occurredAt: now,
        actorId: 'admin-1',
        actorIp: '203.0.113.11',
        action: 'auth.login.failed',
        targetType: 'user',
        targetId: 'user-1',
        summary: 'Failed login recorded explicitly',
        metadata: {}
      }
    ]);
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(list))).toEqual(['constructor', 'execute']);
  });

  it('does not expose update or delete methods on audit application use cases', () => {
    const { record, list } = makeUseCases();

    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(record))).toEqual(['constructor', 'execute']);
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(list))).toEqual(['constructor', 'execute']);
  });
});
