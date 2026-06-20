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
import type { CreateDraftActorRepository, Clock, UniqueIdGenerator } from '../ports/out/create-draft-dependencies.port.js';
import type { RichTextSanitizer, UpdateDraftAuthorizer, UpdateDraftRepository } from '../ports/out/update-draft-dependencies.port.js';
import type { UpdateDraft, UpdateDraftCommand, UpdateDraftResult } from '../ports/in/update-draft.port.js';
import { RichTextBody } from '../../domain/rich-text-body.js';
import { Slug } from '../../domain/slug.js';
export class UpdateDraftActorNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("846")) {
      {}
    } else {
      stryCov_9fa48("846");
      super(stryMutAct_9fa48("847") ? "" : (stryCov_9fa48("847"), 'Draft actor not found'));
      this.name = stryMutAct_9fa48("848") ? "" : (stryCov_9fa48("848"), 'UpdateDraftActorNotFoundError');
    }
  }
}
export class UpdateDraftActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("849")) {
      {}
    } else {
      stryCov_9fa48("849");
      super(stryMutAct_9fa48("850") ? "" : (stryCov_9fa48("850"), 'Draft actor is inactive'));
      this.name = stryMutAct_9fa48("851") ? "" : (stryCov_9fa48("851"), 'UpdateDraftActorInactiveError');
    }
  }
}
export class UpdateDraftNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("852")) {
      {}
    } else {
      stryCov_9fa48("852");
      super(stryMutAct_9fa48("853") ? "" : (stryCov_9fa48("853"), 'Content draft not found'));
      this.name = stryMutAct_9fa48("854") ? "" : (stryCov_9fa48("854"), 'UpdateDraftNotFoundError');
    }
  }
}
export class UpdateDraftForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("855")) {
      {}
    } else {
      stryCov_9fa48("855");
      super(stryMutAct_9fa48("856") ? "" : (stryCov_9fa48("856"), 'Actor is not allowed to edit this content'));
      this.name = stryMutAct_9fa48("857") ? "" : (stryCov_9fa48("857"), 'UpdateDraftForbiddenError');
    }
  }
}
export class UpdateDraftRevisionConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("858")) {
      {}
    } else {
      stryCov_9fa48("858");
      super(stryMutAct_9fa48("859") ? "" : (stryCov_9fa48("859"), 'Content revision is stale'));
      this.name = stryMutAct_9fa48("860") ? "" : (stryCov_9fa48("860"), 'UpdateDraftRevisionConflictError');
    }
  }
}
export class UpdateDraftSlugConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("861")) {
      {}
    } else {
      stryCov_9fa48("861");
      super(stryMutAct_9fa48("862") ? "" : (stryCov_9fa48("862"), 'Content slug already exists'));
      this.name = stryMutAct_9fa48("863") ? "" : (stryCov_9fa48("863"), 'UpdateDraftSlugConflictError');
    }
  }
}
type UpdateDraftDependencies = {
  actors: CreateDraftActorRepository;
  authorizer: UpdateDraftAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  repository: UpdateDraftRepository;
  sanitizer: RichTextSanitizer;
};
export class UpdateDraftUseCase implements UpdateDraft {
  constructor(private readonly dependencies: UpdateDraftDependencies) {}
  async execute(command: UpdateDraftCommand): Promise<UpdateDraftResult> {
    if (stryMutAct_9fa48("864")) {
      {}
    } else {
      stryCov_9fa48("864");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("867") ? false : stryMutAct_9fa48("866") ? true : stryMutAct_9fa48("865") ? actor : (stryCov_9fa48("865", "866", "867"), !actor)) {
        if (stryMutAct_9fa48("868")) {
          {}
        } else {
          stryCov_9fa48("868");
          throw new UpdateDraftActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("871") ? actor.status === 'active' : stryMutAct_9fa48("870") ? false : stryMutAct_9fa48("869") ? true : (stryCov_9fa48("869", "870", "871"), actor.status !== (stryMutAct_9fa48("872") ? "" : (stryCov_9fa48("872"), 'active')))) {
        if (stryMutAct_9fa48("873")) {
          {}
        } else {
          stryCov_9fa48("873");
          throw new UpdateDraftActorInactiveError();
        }
      }
      const record = await this.dependencies.repository.findById(command.contentId);
      if (stryMutAct_9fa48("876") ? false : stryMutAct_9fa48("875") ? true : stryMutAct_9fa48("874") ? record : (stryCov_9fa48("874", "875", "876"), !record)) {
        if (stryMutAct_9fa48("877")) {
          {}
        } else {
          stryCov_9fa48("877");
          throw new UpdateDraftNotFoundError();
        }
      }
      if (stryMutAct_9fa48("880") ? false : stryMutAct_9fa48("879") ? true : stryMutAct_9fa48("878") ? this.dependencies.authorizer.canEditContent({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      }) : (stryCov_9fa48("878", "879", "880"), !this.dependencies.authorizer.canEditContent(stryMutAct_9fa48("881") ? {} : (stryCov_9fa48("881"), {
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })))) {
        if (stryMutAct_9fa48("882")) {
          {}
        } else {
          stryCov_9fa48("882");
          throw new UpdateDraftForbiddenError();
        }
      }
      if (stryMutAct_9fa48("885") ? record.revision === command.revision : stryMutAct_9fa48("884") ? false : stryMutAct_9fa48("883") ? true : (stryCov_9fa48("883", "884", "885"), record.revision !== command.revision)) {
        if (stryMutAct_9fa48("886")) {
          {}
        } else {
          stryCov_9fa48("886");
          throw new UpdateDraftRevisionConflictError();
        }
      }
      const slug = Slug.create(command.slug);
      if (stryMutAct_9fa48("888") ? false : stryMutAct_9fa48("887") ? true : (stryCov_9fa48("887", "888"), await this.dependencies.repository.slugExistsExcluding(record.content.type, slug.value, record.content.id))) {
        if (stryMutAct_9fa48("889")) {
          {}
        } else {
          stryCov_9fa48("889");
          throw new UpdateDraftSlugConflictError();
        }
      }
      const body = this.toBody(command.body);
      record.content.editDraft(stryMutAct_9fa48("890") ? {} : (stryCov_9fa48("890"), {
        title: command.title,
        slug,
        body,
        seo: record.content.seo
      }));
      const savedAt = this.dependencies.clock.now();
      const nextRevision = stryMutAct_9fa48("891") ? record.revision - 1 : (stryCov_9fa48("891"), record.revision + 1);
      await this.dependencies.repository.persistUpdate(stryMutAct_9fa48("892") ? {} : (stryCov_9fa48("892"), {
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: stryMutAct_9fa48("893") ? {} : (stryCov_9fa48("893"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: savedAt
        }),
        audit: stryMutAct_9fa48("894") ? {} : (stryCov_9fa48("894"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("895") ? "" : (stryCov_9fa48("895"), 'content.updated'),
          targetType: stryMutAct_9fa48("896") ? "" : (stryCov_9fa48("896"), 'content'),
          targetId: record.content.id,
          summary: stryMutAct_9fa48("897") ? `` : (stryCov_9fa48("897"), `Updated ${record.content.type} draft: ${record.content.title}`),
          occurredAt: savedAt
        })
      }));
      return stryMutAct_9fa48("898") ? {} : (stryCov_9fa48("898"), {
        id: record.content.id,
        revision: nextRevision,
        savedAt
      });
    }
  }
  private toBody(input: string): RichTextBody | null {
    if (stryMutAct_9fa48("899")) {
      {}
    } else {
      stryCov_9fa48("899");
      if (stryMutAct_9fa48("902") ? input.trim().length !== 0 : stryMutAct_9fa48("901") ? false : stryMutAct_9fa48("900") ? true : (stryCov_9fa48("900", "901", "902"), (stryMutAct_9fa48("903") ? input.length : (stryCov_9fa48("903"), input.trim().length)) === 0)) {
        if (stryMutAct_9fa48("904")) {
          {}
        } else {
          stryCov_9fa48("904");
          return null;
        }
      }
      const sanitized = stryMutAct_9fa48("905") ? this.dependencies.sanitizer.sanitize(input) : (stryCov_9fa48("905"), this.dependencies.sanitizer.sanitize(input).trim());
      return (stryMutAct_9fa48("908") ? sanitized.length !== 0 : stryMutAct_9fa48("907") ? false : stryMutAct_9fa48("906") ? true : (stryCov_9fa48("906", "907", "908"), sanitized.length === 0)) ? null : RichTextBody.create(sanitized);
    }
  }
}