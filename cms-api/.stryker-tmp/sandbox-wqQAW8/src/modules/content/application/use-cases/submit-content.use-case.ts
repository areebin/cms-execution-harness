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
import type { Clock, CreateDraftActorRepository, UniqueIdGenerator } from '../ports/out/create-draft-dependencies.port.js';
import type { SubmitContentAuthorizer, SubmitContentRepository } from '../ports/out/submit-content-dependencies.port.js';
import type { SubmitContent, SubmitContentCommand, SubmitContentResult } from '../ports/in/submit-content.port.js';
export class SubmitContentActorNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("699")) {
      {}
    } else {
      stryCov_9fa48("699");
      super(stryMutAct_9fa48("700") ? "" : (stryCov_9fa48("700"), 'Submit actor not found'));
      this.name = stryMutAct_9fa48("701") ? "" : (stryCov_9fa48("701"), 'SubmitContentActorNotFoundError');
    }
  }
}
export class SubmitContentActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("702")) {
      {}
    } else {
      stryCov_9fa48("702");
      super(stryMutAct_9fa48("703") ? "" : (stryCov_9fa48("703"), 'Submit actor is inactive'));
      this.name = stryMutAct_9fa48("704") ? "" : (stryCov_9fa48("704"), 'SubmitContentActorInactiveError');
    }
  }
}
export class SubmitContentNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("705")) {
      {}
    } else {
      stryCov_9fa48("705");
      super(stryMutAct_9fa48("706") ? "" : (stryCov_9fa48("706"), 'Content draft not found'));
      this.name = stryMutAct_9fa48("707") ? "" : (stryCov_9fa48("707"), 'SubmitContentNotFoundError');
    }
  }
}
export class SubmitContentForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("708")) {
      {}
    } else {
      stryCov_9fa48("708");
      super(stryMutAct_9fa48("709") ? "" : (stryCov_9fa48("709"), 'Actor is not allowed to submit this content'));
      this.name = stryMutAct_9fa48("710") ? "" : (stryCov_9fa48("710"), 'SubmitContentForbiddenError');
    }
  }
}
export class SubmitContentRevisionConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("711")) {
      {}
    } else {
      stryCov_9fa48("711");
      super(stryMutAct_9fa48("712") ? "" : (stryCov_9fa48("712"), 'Content revision is stale'));
      this.name = stryMutAct_9fa48("713") ? "" : (stryCov_9fa48("713"), 'SubmitContentRevisionConflictError');
    }
  }
}
type SubmitContentDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: SubmitContentAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  repository: SubmitContentRepository;
};
export class SubmitContentUseCase implements SubmitContent {
  constructor(private readonly dependencies: SubmitContentDependencies) {}
  async execute(command: SubmitContentCommand): Promise<SubmitContentResult> {
    if (stryMutAct_9fa48("714")) {
      {}
    } else {
      stryCov_9fa48("714");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("717") ? false : stryMutAct_9fa48("716") ? true : stryMutAct_9fa48("715") ? actor : (stryCov_9fa48("715", "716", "717"), !actor)) {
        if (stryMutAct_9fa48("718")) {
          {}
        } else {
          stryCov_9fa48("718");
          throw new SubmitContentActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("721") ? actor.status === 'active' : stryMutAct_9fa48("720") ? false : stryMutAct_9fa48("719") ? true : (stryCov_9fa48("719", "720", "721"), actor.status !== (stryMutAct_9fa48("722") ? "" : (stryCov_9fa48("722"), 'active')))) {
        if (stryMutAct_9fa48("723")) {
          {}
        } else {
          stryCov_9fa48("723");
          throw new SubmitContentActorInactiveError();
        }
      }
      const record = await this.dependencies.repository.findById(command.contentId);
      if (stryMutAct_9fa48("726") ? false : stryMutAct_9fa48("725") ? true : stryMutAct_9fa48("724") ? record : (stryCov_9fa48("724", "725", "726"), !record)) {
        if (stryMutAct_9fa48("727")) {
          {}
        } else {
          stryCov_9fa48("727");
          throw new SubmitContentNotFoundError();
        }
      }
      if (stryMutAct_9fa48("730") ? false : stryMutAct_9fa48("729") ? true : stryMutAct_9fa48("728") ? this.dependencies.authorizer.canSubmitForReview({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      }) : (stryCov_9fa48("728", "729", "730"), !this.dependencies.authorizer.canSubmitForReview(stryMutAct_9fa48("731") ? {} : (stryCov_9fa48("731"), {
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })))) {
        if (stryMutAct_9fa48("732")) {
          {}
        } else {
          stryCov_9fa48("732");
          throw new SubmitContentForbiddenError();
        }
      }
      if (stryMutAct_9fa48("735") ? record.revision === command.revision : stryMutAct_9fa48("734") ? false : stryMutAct_9fa48("733") ? true : (stryCov_9fa48("733", "734", "735"), record.revision !== command.revision)) {
        if (stryMutAct_9fa48("736")) {
          {}
        } else {
          stryCov_9fa48("736");
          throw new SubmitContentRevisionConflictError();
        }
      }
      record.content.submitForReview();
      const submittedAt = this.dependencies.clock.now();
      const nextRevision = stryMutAct_9fa48("737") ? record.revision - 1 : (stryCov_9fa48("737"), record.revision + 1);
      await this.dependencies.repository.persistSubmission(stryMutAct_9fa48("738") ? {} : (stryCov_9fa48("738"), {
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: stryMutAct_9fa48("739") ? {} : (stryCov_9fa48("739"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: submittedAt
        }),
        audit: stryMutAct_9fa48("740") ? {} : (stryCov_9fa48("740"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("741") ? "" : (stryCov_9fa48("741"), 'content.submitted'),
          targetType: stryMutAct_9fa48("742") ? "" : (stryCov_9fa48("742"), 'content'),
          targetId: record.content.id,
          summary: stryMutAct_9fa48("743") ? `` : (stryCov_9fa48("743"), `Submitted ${record.content.type} for review: ${record.content.title}`),
          occurredAt: submittedAt
        })
      }));
      return stryMutAct_9fa48("744") ? {} : (stryCov_9fa48("744"), {
        id: record.content.id,
        status: record.content.status,
        revision: nextRevision,
        submittedAt
      });
    }
  }
}