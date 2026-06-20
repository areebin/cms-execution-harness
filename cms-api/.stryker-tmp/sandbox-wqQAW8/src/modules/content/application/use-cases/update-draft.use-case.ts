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
    if (stryMutAct_9fa48("745")) {
      {}
    } else {
      stryCov_9fa48("745");
      super(stryMutAct_9fa48("746") ? "" : (stryCov_9fa48("746"), 'Draft actor not found'));
      this.name = stryMutAct_9fa48("747") ? "" : (stryCov_9fa48("747"), 'UpdateDraftActorNotFoundError');
    }
  }
}
export class UpdateDraftActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("748")) {
      {}
    } else {
      stryCov_9fa48("748");
      super(stryMutAct_9fa48("749") ? "" : (stryCov_9fa48("749"), 'Draft actor is inactive'));
      this.name = stryMutAct_9fa48("750") ? "" : (stryCov_9fa48("750"), 'UpdateDraftActorInactiveError');
    }
  }
}
export class UpdateDraftNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("751")) {
      {}
    } else {
      stryCov_9fa48("751");
      super(stryMutAct_9fa48("752") ? "" : (stryCov_9fa48("752"), 'Content draft not found'));
      this.name = stryMutAct_9fa48("753") ? "" : (stryCov_9fa48("753"), 'UpdateDraftNotFoundError');
    }
  }
}
export class UpdateDraftForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("754")) {
      {}
    } else {
      stryCov_9fa48("754");
      super(stryMutAct_9fa48("755") ? "" : (stryCov_9fa48("755"), 'Actor is not allowed to edit this content'));
      this.name = stryMutAct_9fa48("756") ? "" : (stryCov_9fa48("756"), 'UpdateDraftForbiddenError');
    }
  }
}
export class UpdateDraftRevisionConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("757")) {
      {}
    } else {
      stryCov_9fa48("757");
      super(stryMutAct_9fa48("758") ? "" : (stryCov_9fa48("758"), 'Content revision is stale'));
      this.name = stryMutAct_9fa48("759") ? "" : (stryCov_9fa48("759"), 'UpdateDraftRevisionConflictError');
    }
  }
}
export class UpdateDraftSlugConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("760")) {
      {}
    } else {
      stryCov_9fa48("760");
      super(stryMutAct_9fa48("761") ? "" : (stryCov_9fa48("761"), 'Content slug already exists'));
      this.name = stryMutAct_9fa48("762") ? "" : (stryCov_9fa48("762"), 'UpdateDraftSlugConflictError');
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
    if (stryMutAct_9fa48("763")) {
      {}
    } else {
      stryCov_9fa48("763");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("766") ? false : stryMutAct_9fa48("765") ? true : stryMutAct_9fa48("764") ? actor : (stryCov_9fa48("764", "765", "766"), !actor)) {
        if (stryMutAct_9fa48("767")) {
          {}
        } else {
          stryCov_9fa48("767");
          throw new UpdateDraftActorNotFoundError();
        }
      }
      if (stryMutAct_9fa48("770") ? actor.status === 'active' : stryMutAct_9fa48("769") ? false : stryMutAct_9fa48("768") ? true : (stryCov_9fa48("768", "769", "770"), actor.status !== (stryMutAct_9fa48("771") ? "" : (stryCov_9fa48("771"), 'active')))) {
        if (stryMutAct_9fa48("772")) {
          {}
        } else {
          stryCov_9fa48("772");
          throw new UpdateDraftActorInactiveError();
        }
      }
      const record = await this.dependencies.repository.findById(command.contentId);
      if (stryMutAct_9fa48("775") ? false : stryMutAct_9fa48("774") ? true : stryMutAct_9fa48("773") ? record : (stryCov_9fa48("773", "774", "775"), !record)) {
        if (stryMutAct_9fa48("776")) {
          {}
        } else {
          stryCov_9fa48("776");
          throw new UpdateDraftNotFoundError();
        }
      }
      if (stryMutAct_9fa48("779") ? false : stryMutAct_9fa48("778") ? true : stryMutAct_9fa48("777") ? this.dependencies.authorizer.canEditContent({
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      }) : (stryCov_9fa48("777", "778", "779"), !this.dependencies.authorizer.canEditContent(stryMutAct_9fa48("780") ? {} : (stryCov_9fa48("780"), {
        role: actor.role,
        actorId: actor.id,
        authorId: record.content.authorId
      })))) {
        if (stryMutAct_9fa48("781")) {
          {}
        } else {
          stryCov_9fa48("781");
          throw new UpdateDraftForbiddenError();
        }
      }
      if (stryMutAct_9fa48("784") ? record.revision === command.revision : stryMutAct_9fa48("783") ? false : stryMutAct_9fa48("782") ? true : (stryCov_9fa48("782", "783", "784"), record.revision !== command.revision)) {
        if (stryMutAct_9fa48("785")) {
          {}
        } else {
          stryCov_9fa48("785");
          throw new UpdateDraftRevisionConflictError();
        }
      }
      const slug = Slug.create(command.slug);
      if (stryMutAct_9fa48("787") ? false : stryMutAct_9fa48("786") ? true : (stryCov_9fa48("786", "787"), await this.dependencies.repository.slugExistsExcluding(record.content.type, slug.value, record.content.id))) {
        if (stryMutAct_9fa48("788")) {
          {}
        } else {
          stryCov_9fa48("788");
          throw new UpdateDraftSlugConflictError();
        }
      }
      const body = this.toBody(command.body);
      record.content.editDraft(stryMutAct_9fa48("789") ? {} : (stryCov_9fa48("789"), {
        title: command.title,
        slug,
        body,
        seo: record.content.seo
      }));
      const savedAt = this.dependencies.clock.now();
      const nextRevision = stryMutAct_9fa48("790") ? record.revision - 1 : (stryCov_9fa48("790"), record.revision + 1);
      await this.dependencies.repository.persistUpdate(stryMutAct_9fa48("791") ? {} : (stryCov_9fa48("791"), {
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: stryMutAct_9fa48("792") ? {} : (stryCov_9fa48("792"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: savedAt
        }),
        audit: stryMutAct_9fa48("793") ? {} : (stryCov_9fa48("793"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("794") ? "" : (stryCov_9fa48("794"), 'content.updated'),
          targetType: stryMutAct_9fa48("795") ? "" : (stryCov_9fa48("795"), 'content'),
          targetId: record.content.id,
          summary: stryMutAct_9fa48("796") ? `` : (stryCov_9fa48("796"), `Updated ${record.content.type} draft: ${record.content.title}`),
          occurredAt: savedAt
        })
      }));
      return stryMutAct_9fa48("797") ? {} : (stryCov_9fa48("797"), {
        id: record.content.id,
        revision: nextRevision,
        savedAt
      });
    }
  }
  private toBody(input: string): RichTextBody | null {
    if (stryMutAct_9fa48("798")) {
      {}
    } else {
      stryCov_9fa48("798");
      if (stryMutAct_9fa48("801") ? input.trim().length !== 0 : stryMutAct_9fa48("800") ? false : stryMutAct_9fa48("799") ? true : (stryCov_9fa48("799", "800", "801"), (stryMutAct_9fa48("802") ? input.length : (stryCov_9fa48("802"), input.trim().length)) === 0)) {
        if (stryMutAct_9fa48("803")) {
          {}
        } else {
          stryCov_9fa48("803");
          return null;
        }
      }
      const sanitized = stryMutAct_9fa48("804") ? this.dependencies.sanitizer.sanitize(input) : (stryCov_9fa48("804"), this.dependencies.sanitizer.sanitize(input).trim());
      return (stryMutAct_9fa48("807") ? sanitized.length !== 0 : stryMutAct_9fa48("806") ? false : stryMutAct_9fa48("805") ? true : (stryCov_9fa48("805", "806", "807"), sanitized.length === 0)) ? null : RichTextBody.create(sanitized);
    }
  }
}