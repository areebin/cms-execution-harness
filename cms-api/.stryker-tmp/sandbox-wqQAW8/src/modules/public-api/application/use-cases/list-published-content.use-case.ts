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
import type { ListPublishedContent, ListPublishedContentCommand } from '../ports/in/list-published-content.port.js';
import type { Clock, PublicContentRepository } from '../ports/out/public-content-repository.port.js';
import type { PublicContentDto } from '../public-content.dto.js';
import { toPublicContentDto } from '../public-content.mapper.js';
import { currentPublishedVisibility } from '../public-content-visibility.js';
type ListPublishedContentDependencies = {
  repository: PublicContentRepository;
  clock: Clock;
};
export class ListPublishedContentUseCase implements ListPublishedContent {
  constructor(private readonly dependencies: ListPublishedContentDependencies) {}
  async execute(command: ListPublishedContentCommand): Promise<PublicContentDto[]> {
    if (stryMutAct_9fa48("1113")) {
      {}
    } else {
      stryCov_9fa48("1113");
      const records = await this.dependencies.repository.list(currentPublishedVisibility(this.dependencies.clock.now(), command.type));
      return records.map(toPublicContentDto);
    }
  }
}