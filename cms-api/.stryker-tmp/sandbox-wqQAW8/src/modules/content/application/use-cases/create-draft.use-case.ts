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
    if (stryMutAct_9fa48("636")) {
      {}
    } else {
      stryCov_9fa48("636");
      super(stryMutAct_9fa48("637") ? "" : (stryCov_9fa48("637"), 'Draft actor not found'));
      this.name = stryMutAct_9fa48("638") ? "" : (stryCov_9fa48("638"), 'CreateDraftActorNotFoundError');
    }
  }
}
export class CreateDraftActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("639")) {
      {}
    } else {
      stryCov_9fa48("639");
      super(stryMutAct_9fa48("640") ? "" : (stryCov_9fa48("640"), 'Draft actor is inactive'));
      this.name = stryMutAct_9fa48("641") ? "" : (stryCov_9fa48("641"), 'CreateDraftActorInactiveError');
    }
  }
}
export class CreateDraftForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("642")) {
      {}
    } else {
      stryCov_9fa48("642");
      super(stryMutAct_9fa48("643") ? "" : (stryCov_9fa48("643"), 'Actor is not allowed to create content'));
      this.name = stryMutAct_9fa48("644") ? "" : (stryCov_9fa48("644"), 'CreateDraftForbiddenError');
    }
  }
}
export class CreateDraftSlugConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("645")) {
      {}
    } else {
      stryCov_9fa48("645");
      super(stryMutAct_9fa48("646") ? "" : (stryCov_9fa48("646"), 'Content slug already exists'));
      this.name = stryMutAct_9fa48("647") ? "" : (stryCov_9fa48("647"), 'CreateDraftSlugConflictError');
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
    if (stryMutAct_9fa48("648")) {
      {}
    } else {
      stryCov_9fa48("648");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("651") ? false : stryMutAct_9fa48("650") ? true : stryMutAct_9fa48("649") ? actor : (stryCov_9fa48("649", "650", "651"), !actor)) {
        if (stryMutAct_9fa48("652")) {
          {}
        } else {
          stryCov_9fa48("652");
          throw new CreateDraftActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("655") ? actor.status === 'active' : stryMutAct_9fa48("654") ? false : stryMutAct_9fa48("653") ? true : (stryCov_9fa48("653", "654", "655"), actor.status !== (stryMutAct_9fa48("656") ? "" : (stryCov_9fa48("656"), 'active')))) {
        if (stryMutAct_9fa48("657")) {
          {}
        } else {
          stryCov_9fa48("657");
          throw new CreateDraftActorInactiveError();
        }
      }
      if (stryMutAct_9fa48("660") ? false : stryMutAct_9fa48("659") ? true : stryMutAct_9fa48("658") ? this.dependencies.authorizer.canCreateContent(actor.role) : (stryCov_9fa48("658", "659", "660"), !this.dependencies.authorizer.canCreateContent(actor.role))) {
        if (stryMutAct_9fa48("661")) {
          {}
        } else {
          stryCov_9fa48("661");
          throw new CreateDraftForbiddenError();
        }
      }
      const slug = Slug.create(stryMutAct_9fa48("662") ? command.slug && command.title : (stryCov_9fa48("662"), command.slug ?? command.title));
      if (stryMutAct_9fa48("664") ? false : stryMutAct_9fa48("663") ? true : (stryCov_9fa48("663", "664"), await this.dependencies.persistence.slugExists(command.type, slug.value))) {
        if (stryMutAct_9fa48("665")) {
          {}
        } else {
          stryCov_9fa48("665");
          throw new CreateDraftSlugConflictError();
        }
      }
      const content = Content.createDraft(stryMutAct_9fa48("666") ? {} : (stryCov_9fa48("666"), {
        id: this.dependencies.ids.next(),
        type: command.type,
        title: command.title,
        authorId: actor.id,
        slug
      }));
      const occurredAt = this.dependencies.clock.now();
      await this.dependencies.persistence.persist(stryMutAct_9fa48("667") ? {} : (stryCov_9fa48("667"), {
        content,
        version: stryMutAct_9fa48("668") ? {} : (stryCov_9fa48("668"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          createdAt: occurredAt
        }),
        audit: stryMutAct_9fa48("669") ? {} : (stryCov_9fa48("669"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("670") ? "" : (stryCov_9fa48("670"), 'content.created'),
          targetType: stryMutAct_9fa48("671") ? "" : (stryCov_9fa48("671"), 'content'),
          targetId: content.id,
          summary: stryMutAct_9fa48("672") ? `` : (stryCov_9fa48("672"), `Created ${content.type} draft: ${content.title}`),
          occurredAt
        })
      }));
      return stryMutAct_9fa48("673") ? {} : (stryCov_9fa48("673"), {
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