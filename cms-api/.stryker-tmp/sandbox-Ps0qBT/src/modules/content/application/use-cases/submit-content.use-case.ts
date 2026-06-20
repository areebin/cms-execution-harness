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
    if (stryMutAct_9fa48("800")) {
      {}
    } else {
      stryCov_9fa48("800");
      super(stryMutAct_9fa48("801") ? "" : (stryCov_9fa48("801"), 'Submit actor not found'));
      this.name = stryMutAct_9fa48("802") ? "" : (stryCov_9fa48("802"), 'SubmitContentActorNotFoundError');
    }
  }
}
export class SubmitContentActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("803")) {
      {}
    } else {
      stryCov_9fa48("803");
      super(stryMutAct_9fa48("804") ? "" : (stryCov_9fa48("804"), 'Submit actor is inactive'));
      this.name = stryMutAct_9fa48("805") ? "" : (stryCov_9fa48("805"), 'SubmitContentActorInactiveError');
    }
  }
}
export class SubmitContentNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("806")) {
      {}
    } else {
      stryCov_9fa48("806");
      super(stryMutAct_9fa48("807") ? "" : (stryCov_9fa48("807"), 'Content draft not found'));
      this.name = stryMutAct_9fa48("808") ? "" : (stryCov_9fa48("808"), 'SubmitContentNotFoundError');
    }
  }
}
export class SubmitContentForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("809")) {
      {}
    } else {
      stryCov_9fa48("809");
      super(stryMutAct_9fa48("810") ? "" : (stryCov_9fa48("810"), 'Actor is not allowed to submit this content'));
      this.name = stryMutAct_9fa48("811") ? "" : (stryCov_9fa48("811"), 'SubmitContentForbiddenError');
    }
  }
}
export class SubmitContentRevisionConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("812")) {
      {}
    } else {
      stryCov_9fa48("812");
      super(stryMutAct_9fa48("813") ? "" : (stryCov_9fa48("813"), 'Content revision is stale'));
      this.name = stryMutAct_9fa48("814") ? "" : (stryCov_9fa48("814"), 'SubmitContentRevisionConflictError');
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
    if (stryMutAct_9fa48("815")) {
      {}
    } else {
      stryCov_9fa48("815");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("818") ? false : stryMutAct_9fa48("817") ? true : stryMutAct_9fa48("816") ? actor : (stryCov_9fa48("816", "817", "818"), !actor)) {
        if (stryMutAct_9fa48("819")) {
          {}
        } else {
          stryCov_9fa48("819");
          throw new SubmitContentActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("822") ? actor.status === 'active' : stryMutAct_9fa48("821") ? false : stryMutAct_9fa48("820") ? true : (stryCov_9fa48("820", "821", "822"), actor.status !== (stryMutAct_9fa48("823") ? "" : (stryCov_9fa48("823"), 'active')))) {
        if (stryMutAct_9fa48("824")) {
          {}
        } else {
          stryCov_9fa48("824");
          throw new SubmitContentActorInactiveError();
        }
      }
      const record = await this.dependencies.repository.findById(command.contentId);
      if (stryMutAct_9fa48("827") ? false : stryMutAct_9fa48("826") ? true : stryMutAct_9fa48("825") ? record : (stryCov_9fa48("825", "826", "827"), !record)) {
        if (stryMutAct_9fa48("828")) {
          {}
        } else {
          stryCov_9fa48("828");
          throw new SubmitContentNotFoundError();
        }
      }
      if (stryMutAct_9fa48("831") ? false : stryMutAct_9fa48("830") ? true : stryMutAct_9fa48("829") ? this.dependencies.authorizer.canSubmitForReview({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      }) : (stryCov_9fa48("829", "830", "831"), !this.dependencies.authorizer.canSubmitForReview(stryMutAct_9fa48("832") ? {} : (stryCov_9fa48("832"), {
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })))) {
        if (stryMutAct_9fa48("833")) {
          {}
        } else {
          stryCov_9fa48("833");
          throw new SubmitContentForbiddenError();
        }
      }
      if (stryMutAct_9fa48("836") ? record.revision === command.revision : stryMutAct_9fa48("835") ? false : stryMutAct_9fa48("834") ? true : (stryCov_9fa48("834", "835", "836"), record.revision !== command.revision)) {
        if (stryMutAct_9fa48("837")) {
          {}
        } else {
          stryCov_9fa48("837");
          throw new SubmitContentRevisionConflictError();
        }
      }
      record.content.submitForReview();
      const submittedAt = this.dependencies.clock.now();
      const nextRevision = stryMutAct_9fa48("838") ? record.revision - 1 : (stryCov_9fa48("838"), record.revision + 1);
      await this.dependencies.repository.persistSubmission(stryMutAct_9fa48("839") ? {} : (stryCov_9fa48("839"), {
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: stryMutAct_9fa48("840") ? {} : (stryCov_9fa48("840"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: submittedAt
        }),
        audit: stryMutAct_9fa48("841") ? {} : (stryCov_9fa48("841"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("842") ? "" : (stryCov_9fa48("842"), 'content.submitted'),
          targetType: stryMutAct_9fa48("843") ? "" : (stryCov_9fa48("843"), 'content'),
          targetId: record.content.id,
          summary: stryMutAct_9fa48("844") ? `` : (stryCov_9fa48("844"), `Submitted ${record.content.type} for review: ${record.content.title}`),
          occurredAt: submittedAt
        })
      }));
      return stryMutAct_9fa48("845") ? {} : (stryCov_9fa48("845"), {
        id: record.content.id,
        status: record.content.status,
        revision: nextRevision,
        submittedAt
      });
    }
  }
}