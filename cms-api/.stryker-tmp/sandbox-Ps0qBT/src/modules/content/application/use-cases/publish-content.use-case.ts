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
import type { PublishContent, PublishContentCommand, PublishContentResult } from '../ports/in/publish-content.port.js';
import type { Clock, ContentRepository, DomainEventPublisher, PublishActorRepository, PublishContentAuthorizer, UniqueIdGenerator } from '../ports/out/publish-content-dependencies.port.js';
export class ContentNotFoundError extends Error {
  constructor(contentId: string) {
    if (stryMutAct_9fa48("762")) {
      {}
    } else {
      stryCov_9fa48("762");
      super(stryMutAct_9fa48("763") ? `` : (stryCov_9fa48("763"), `Content not found: ${contentId}`));
      this.name = stryMutAct_9fa48("764") ? "" : (stryCov_9fa48("764"), 'ContentNotFoundError');
    }
  }
}
export class PublishActorNotFoundError extends Error {
  constructor(actorId: string) {
    if (stryMutAct_9fa48("765")) {
      {}
    } else {
      stryCov_9fa48("765");
      super(stryMutAct_9fa48("766") ? `` : (stryCov_9fa48("766"), `Publish actor not found: ${actorId}`));
      this.name = stryMutAct_9fa48("767") ? "" : (stryCov_9fa48("767"), 'PublishActorNotFoundError');
    }
  }
}
export class PublishActorInactiveError extends Error {
  constructor() {
    if (stryMutAct_9fa48("768")) {
      {}
    } else {
      stryCov_9fa48("768");
      super(stryMutAct_9fa48("769") ? "" : (stryCov_9fa48("769"), 'Publish actor is inactive'));
      this.name = stryMutAct_9fa48("770") ? "" : (stryCov_9fa48("770"), 'PublishActorInactiveError');
    }
  }
}
export class PublishContentForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("771")) {
      {}
    } else {
      stryCov_9fa48("771");
      super(stryMutAct_9fa48("772") ? "" : (stryCov_9fa48("772"), 'Actor is not allowed to publish content'));
      this.name = stryMutAct_9fa48("773") ? "" : (stryCov_9fa48("773"), 'PublishContentForbiddenError');
    }
  }
}
export class PublishContentRevisionConflictError extends Error {
  constructor() {
    if (stryMutAct_9fa48("774")) {
      {}
    } else {
      stryCov_9fa48("774");
      super(stryMutAct_9fa48("775") ? "" : (stryCov_9fa48("775"), 'Content changed while it was being published'));
      this.name = stryMutAct_9fa48("776") ? "" : (stryCov_9fa48("776"), 'PublishContentRevisionConflictError');
    }
  }
}
export type PublishContentUseCaseDependencies = {
  contents: ContentRepository;
  actors: PublishActorRepository;
  authorizer: PublishContentAuthorizer;
  clock: Clock;
  ids: UniqueIdGenerator;
  events: DomainEventPublisher;
};
export class PublishContentUseCase implements PublishContent {
  constructor(private readonly dependencies: PublishContentUseCaseDependencies) {}
  async execute(command: PublishContentCommand): Promise<PublishContentResult> {
    if (stryMutAct_9fa48("777")) {
      {}
    } else {
      stryCov_9fa48("777");
      const actor = await this.dependencies.actors.findById(command.actorId);
      if (stryMutAct_9fa48("780") ? false : stryMutAct_9fa48("779") ? true : stryMutAct_9fa48("778") ? actor : (stryCov_9fa48("778", "779", "780"), !actor)) throw new PublishActorNotFoundError(command.actorId);
      if (stryMutAct_9fa48("783") ? actor.status === 'active' : stryMutAct_9fa48("782") ? false : stryMutAct_9fa48("781") ? true : (stryCov_9fa48("781", "782", "783"), actor.status !== (stryMutAct_9fa48("784") ? "" : (stryCov_9fa48("784"), 'active')))) throw new PublishActorInactiveError();
      const record = await this.dependencies.contents.findById(command.contentId);
      if (stryMutAct_9fa48("787") ? false : stryMutAct_9fa48("786") ? true : stryMutAct_9fa48("785") ? record : (stryCov_9fa48("785", "786", "787"), !record)) throw new ContentNotFoundError(command.contentId);
      if (stryMutAct_9fa48("790") ? false : stryMutAct_9fa48("789") ? true : stryMutAct_9fa48("788") ? this.dependencies.authorizer.canPublishContent(actor.role) : (stryCov_9fa48("788", "789", "790"), !this.dependencies.authorizer.canPublishContent(actor.role))) {
        if (stryMutAct_9fa48("791")) {
          {}
        } else {
          stryCov_9fa48("791");
          throw new PublishContentForbiddenError();
        }
      }
      const publishedAt = this.dependencies.clock.now();
      record.content.publish(publishedAt);
      const nextRevision = stryMutAct_9fa48("792") ? record.revision - 1 : (stryCov_9fa48("792"), record.revision + 1);
      await this.dependencies.contents.persistPublication(stryMutAct_9fa48("793") ? {} : (stryCov_9fa48("793"), {
        content: record.content,
        expectedRevision: record.revision,
        nextRevision,
        version: stryMutAct_9fa48("794") ? {} : (stryCov_9fa48("794"), {
          id: this.dependencies.ids.next(),
          editorId: actor.id,
          versionNumber: nextRevision,
          createdAt: publishedAt
        }),
        audit: stryMutAct_9fa48("795") ? {} : (stryCov_9fa48("795"), {
          id: this.dependencies.ids.next(),
          actorId: actor.id,
          actorIp: command.actorIp,
          action: stryMutAct_9fa48("796") ? "" : (stryCov_9fa48("796"), 'content.published'),
          targetType: stryMutAct_9fa48("797") ? "" : (stryCov_9fa48("797"), 'content'),
          targetId: record.content.id,
          summary: stryMutAct_9fa48("798") ? `` : (stryCov_9fa48("798"), `Published ${record.content.type}: ${record.content.title}`),
          occurredAt: publishedAt
        })
      }));
      await this.dependencies.events.publishAll(record.content.pullDomainEvents());
      return stryMutAct_9fa48("799") ? {} : (stryCov_9fa48("799"), {
        id: record.content.id,
        status: record.content.status,
        revision: nextRevision,
        publishedAt
      });
    }
  }
}