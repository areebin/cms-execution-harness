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
import type { GetPublishedContentBySlug, GetPublishedContentBySlugCommand } from '../ports/in/get-published-content-by-slug.port.js';
import type { Clock, PublicContentRepository } from '../ports/out/public-content-repository.port.js';
import type { PublicContentDto } from '../public-content.dto.js';
import { toPublicContentDto } from '../public-content.mapper.js';
import { currentPublishedVisibility } from '../public-content-visibility.js';
export class PublicContentNotFoundError extends Error {
  constructor() {
    if (stryMutAct_9fa48("1104")) {
      {}
    } else {
      stryCov_9fa48("1104");
      super(stryMutAct_9fa48("1105") ? "" : (stryCov_9fa48("1105"), 'Public content not found'));
      this.name = stryMutAct_9fa48("1106") ? "" : (stryCov_9fa48("1106"), 'PublicContentNotFoundError');
    }
  }
}
type GetPublishedContentBySlugDependencies = {
  repository: PublicContentRepository;
  clock: Clock;
};
export class GetPublishedContentBySlugUseCase implements GetPublishedContentBySlug {
  constructor(private readonly dependencies: GetPublishedContentBySlugDependencies) {}
  async execute(command: GetPublishedContentBySlugCommand): Promise<PublicContentDto> {
    if (stryMutAct_9fa48("1107")) {
      {}
    } else {
      stryCov_9fa48("1107");
      const record = await this.dependencies.repository.findBySlug(stryMutAct_9fa48("1108") ? {} : (stryCov_9fa48("1108"), {
        ...currentPublishedVisibility(this.dependencies.clock.now()),
        type: command.type,
        slug: command.slug
      }));
      if (stryMutAct_9fa48("1111") ? false : stryMutAct_9fa48("1110") ? true : stryMutAct_9fa48("1109") ? record : (stryCov_9fa48("1109", "1110", "1111"), !record)) {
        if (stryMutAct_9fa48("1112")) {
          {}
        } else {
          stryCov_9fa48("1112");
          throw new PublicContentNotFoundError();
        }
      }
      return toPublicContentDto(record);
    }
  }
}