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
import type { CreateDraft, CreateDraftCommand, CreateDraftResult } from '../ports/in/create-draft.port.js';
import type { Clock, CreateDraftActorRepository, CreateDraftAuthorizer, DraftPersistence, UniqueIdGenerator } from '../ports/out/create-draft-dependencies.port.js';
import { Content } from '../../domain/content.js';
import { Slug } from '../../domain/slug.js';
export class CreateDraftActorNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("724")) {
      {}
    } else {
      stryCov_9fa48("724");
      super(stryMutAct_9fa48("725") ? "" : (stryCov_9fa48("725"), 'Draft actor not found'));
      this.name = stryMutAct_9fa48("726") ? "" : (stryCov_9fa48("726"), 'CreateDraftActorNotFoundError');
    }
  }
}
export class CreateDraftActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("727")) {
      {}
    } else {
      stryCov_9fa48("727");
      super(stryMutAct_9fa48("728") ? "" : (stryCov_9fa48("728"), 'Draft actor is inactive'));
      this.name = stryMutAct_9fa48("729") ? "" : (stryCov_9fa48("729"), 'CreateDraftActorInactiveError');
    }
  }
}
export class CreateDraftForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("730")) {
      {}
    } else {
      stryCov_9fa48("730");
      super(stryMutAct_9fa48("731") ? "" : (stryCov_9fa48("731"), 'Actor is not allowed to create content'));
      this.name = stryMutAct_9fa48("732") ? "" : (stryCov_9fa48("732"), 'CreateDraftForbiddenError');
    }
  }
}
export class CreateDraftSlugConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("733")) {
      {}
    } else {
      stryCov_9fa48("733");
      super(stryMutAct_9fa48("734") ? "" : (stryCov_9fa48("734"), 'Content slug already exists'));
      this.name = stryMutAct_9fa48("735") ? "" : (stryCov_9fa48("735"), 'CreateDraftSlugConflictError');
    }
  }
}
type CreateDraftDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: CreateDraftAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  persistence: DraftPersistence;
};
export class CreateDraftUseCase implements CreateDraft {
  constructor(private readonly dependencies: CreateDraftDependencies) {}
  async execute(command: CreateDraftCommand): Promise<CreateDraftResult> {
    if (stryMutAct_9fa48("736")) {
      {}
    } else {
      stryCov_9fa48("736");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("739") ? false : stryMutAct_9fa48("738") ? true : stryMutAct_9fa48("737") ? actor : (stryCov_9fa48("737", "738", "739"), !actor)) {
        if (stryMutAct_9fa48("740")) {
          {}
        } else {
          stryCov_9fa48("740");
          throw new CreateDraftActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("743") ? actor.status === 'active' : stryMutAct_9fa48("742") ? false : stryMutAct_9fa48("741") ? true : (stryCov_9fa48("741", "742", "743"), actor.status !== (stryMutAct_9fa48("744") ? "" : (stryCov_9fa48("744"), 'active')))) {
        if (stryMutAct_9fa48("745")) {
          {}
        } else {
          stryCov_9fa48("745");
          throw new CreateDraftActorInactiveError();
        }
      }
      if (stryMutAct_9fa48("748") ? false : stryMutAct_9fa48("747") ? true : stryMutAct_9fa48("746") ? this.dependencies.authorizer.canCreateContent(actor.role) : (stryCov_9fa48("746", "747", "748"), !this.dependencies.authorizer.canCreateContent(actor.role))) {
        if (stryMutAct_9fa48("749")) {
          {}
        } else {
          stryCov_9fa48("749");
          throw new CreateDraftForbiddenError();
        }
      }
      const slug = Slug.create(stryMutAct_9fa48("750") ? command.slug && command.title : (stryCov_9fa48("750"), command.slug ?? command.title));
      if (stryMutAct_9fa48("752") ? false : stryMutAct_9fa48("751") ? true : (stryCov_9fa48("751", "752"), await this.dependencies.persistence.slugExists(command.type, slug.value))) {
        if (stryMutAct_9fa48("753")) {
          {}
        } else {
          stryCov_9fa48("753");
          throw new CreateDraftSlugConflictError();
        }
      }
      const content = Content.createDraft(stryMutAct_9fa48("754") ? {} : (stryCov_9fa48("754"), {
        id: this.dependencies.ids.next(),
        type: command.type,
        title: command.title,
        authorId: actor.id,
        slug
      }));
      const occurredAt = this.dependencies.clock.now();
      await this.dependencies.persistence.persist(stryMutAct_9fa48("755") ? {} : (stryCov_9fa48("755"), {
        content,
        version: stryMutAct_9fa48("756") ? {} : (stryCov_9fa48("756"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          createdAt: occurredAt
        }),
        audit: stryMutAct_9fa48("757") ? {} : (stryCov_9fa48("757"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("758") ? "" : (stryCov_9fa48("758"), 'content.created'),
          targetType: stryMutAct_9fa48("759") ? "" : (stryCov_9fa48("759"), 'content'),
          targetId: content.id,
          summary: stryMutAct_9fa48("760") ? `` : (stryCov_9fa48("760"), `Created ${content.type} draft: ${content.title}`),
          occurredAt
        })
      }));
      return stryMutAct_9fa48("761") ? {} : (stryCov_9fa48("761"), {
        id: content.id,
        type: content.type,
        title: content.title,
        slug: content.slug.value,
        status: content.status,
        authorId: content.authorId,
        revision: 1
      });
    }
  }
}