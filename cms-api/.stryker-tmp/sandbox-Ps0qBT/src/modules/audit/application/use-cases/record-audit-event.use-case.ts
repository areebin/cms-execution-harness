// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
import { AuditEvent } from '../../domain/audit-event.js';
import type { RecordAuditEvent, RecordAuditEventCommand, RecordAuditEventResult } from '../ports/in/record-audit-event.port.js';
import type { AuditEventRepository, Clock, IdGenerator } from '../ports/out/audit-event-repository.port.js';
type RecordAuditEventDependencies = {
  repository: AuditEventRepository;
  ids: IdGenerator;
  clock: Clock;
};
export class RecordAuditEventUseCase implements RecordAuditEvent {
  constructor(private readonly dependencies: RecordAuditEventDependencies) {}
  async execute(command: RecordAuditEventCommand): Promise<RecordAuditEventResult> {
    if (stryMutAct_9fa48("3")) {
      {}
    } else {
      stryCov_9fa48("3");
      const occurredAt = this.dependencies.clock.now();
      const auditEventId = this.dependencies.ids.nextId();
      const event = AuditEvent.create(stryMutAct_9fa48("4") ? {} : (stryCov_9fa48("4"), {
        id: auditEventId,
        occurredAt,
        actorId: command.actorId,
        actorIp: command.actorIp,
        action: command.action,
        targetType: command.targetType,
        targetId: command.targetId,
        summary: command.summary,
        ...((stryMutAct_9fa48("7") ? command.metadata !== undefined : stryMutAct_9fa48("6") ? false : stryMutAct_9fa48("5") ? true : (stryCov_9fa48("5", "6", "7"), command.metadata === undefined)) ? {} : stryMutAct_9fa48("8") ? {} : (stryCov_9fa48("8"), {
          metadata: command.metadata
        }))
      }));
      await this.dependencies.repository.append(event);
      return stryMutAct_9fa48("9") ? {} : (stryCov_9fa48("9"), {
        auditEventId,
        occurredAt
      });
    }
  }
}