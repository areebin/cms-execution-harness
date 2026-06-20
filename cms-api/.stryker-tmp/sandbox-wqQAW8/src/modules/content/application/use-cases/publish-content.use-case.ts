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
import type { Clock, ContentRepository, DomainEventPublisher, PublishActorRepository, PublishContentAuthorizer, TransactionRunner } from '../ports/out/publish-content-dependencies.port.js';
export class ContentNotFoundError extends Error {
  constructor(contentId: string) {
    if (stryMutAct_9fa48("674")) {
      {}
    } else {
      stryCov_9fa48("674");
      super(stryMutAct_9fa48("675") ? `` : (stryCov_9fa48("675"), `Content not found: ${contentId}`));
      this.name = stryMutAct_9fa48("676") ? "" : (stryCov_9fa48("676"), 'ContentNotFoundError');
    }
  }
}
export class PublishActorNotFoundError extends Error {
  constructor(actorId: string) {
    if (stryMutAct_9fa48("677")) {
      {}
    } else {
      stryCov_9fa48("677");
      super(stryMutAct_9fa48("678") ? `` : (stryCov_9fa48("678"), `Publish actor not found: ${actorId}`));
      this.name = stryMutAct_9fa48("679") ? "" : (stryCov_9fa48("679"), 'PublishActorNotFoundError');
    }
  }
}
export class PublishContentForbiddenError extends Error {
  constructor() {
    if (stryMutAct_9fa48("680")) {
      {}
    } else {
      stryCov_9fa48("680");
      super(stryMutAct_9fa48("681") ? "" : (stryCov_9fa48("681"), 'Actor is not allowed to publish content'));
      this.name = stryMutAct_9fa48("682") ? "" : (stryCov_9fa48("682"), 'PublishContentForbiddenError');
    }
  }
}
export type PublishContentUseCaseDependencies = {
  contents: ContentRepository;
  actors: PublishActorRepository;
  authorizer: PublishContentAuthorizer;
  clock: Clock;
  events: DomainEventPublisher;
  tx: TransactionRunner;
};
export class PublishContentUseCase implements PublishContent {
  constructor(private readonly dependencies: PublishContentUseCaseDependencies) {}
  execute(command: PublishContentCommand): Promise<PublishContentResult> {
    if (stryMutAct_9fa48("683")) {
      {}
    } else {
      stryCov_9fa48("683");
      return this.dependencies.tx.run(async () => {
        if (stryMutAct_9fa48("684")) {
          {}
        } else {
          stryCov_9fa48("684");
          const [content, actor] = await Promise.all(stryMutAct_9fa48("685") ? [] : (stryCov_9fa48("685"), [this.dependencies.contents.findById(command.contentId), this.dependencies.actors.findById(command.actorId)]));
          if (stryMutAct_9fa48("688") ? false : stryMutAct_9fa48("687") ? true : stryMutAct_9fa48("686") ? content : (stryCov_9fa48("686", "687", "688"), !content)) {
            if (stryMutAct_9fa48("689")) {
              {}
            } else {
              stryCov_9fa48("689");
              throw new ContentNotFoundError(command.contentId);
            }
          }
          if (stryMutAct_9fa48("692") ? false : stryMutAct_9fa48("691") ? true : stryMutAct_9fa48("690") ? actor : (stryCov_9fa48("690", "691", "692"), !actor)) {
            if (stryMutAct_9fa48("693")) {
              {}
            } else {
              stryCov_9fa48("693");
              throw new PublishActorNotFoundError(command.actorId);
            }
          }
          if (stryMutAct_9fa48("696") ? false : stryMutAct_9fa48("695") ? true : stryMutAct_9fa48("694") ? this.dependencies.authorizer.canPublishContent(actor.role) : (stryCov_9fa48("694", "695", "696"), !this.dependencies.authorizer.canPublishContent(actor.role))) {
            if (stryMutAct_9fa48("697")) {
              {}
            } else {
              stryCov_9fa48("697");
              throw new PublishContentForbiddenError();
            }
          }
          const publishedAt = this.dependencies.clock.now();
          content.publish(publishedAt);
          await this.dependencies.contents.save(content);
          await this.dependencies.events.publishAll(content.pullDomainEvents());
          return stryMutAct_9fa48("698") ? {} : (stryCov_9fa48("698"), {
            contentId: content.id,
            status: content.status,
            publishedAt
          });
        }
      });
    }
  }
}