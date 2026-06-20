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
export class InvalidSlugError extends Error {
  constructor(value: string) {
    if (stryMutAct_9fa48("960")) {
      {}
    } else {
      stryCov_9fa48("960");
      super(stryMutAct_9fa48("961") ? `` : (stryCov_9fa48("961"), `Invalid slug: ${value}`));
      this.name = stryMutAct_9fa48("962") ? "" : (stryCov_9fa48("962"), 'InvalidSlugError');
    }
  }
}
export class Slug {
  private constructor(public readonly value: string) {
    if (stryMutAct_9fa48("963")) {
      {}
    } else {
      stryCov_9fa48("963");
      Object.freeze(this);
    }
  }
  static create(input: string): Slug {
    if (stryMutAct_9fa48("964")) {
      {}
    } else {
      stryCov_9fa48("964");
      const normalized = stryMutAct_9fa48("966") ? input.toLowerCase().replace(/\s+/g, '-') : stryMutAct_9fa48("965") ? input.trim().toUpperCase().replace(/\s+/g, '-') : (stryCov_9fa48("965", "966"), input.trim().toLowerCase().replace(stryMutAct_9fa48("968") ? /\S+/g : stryMutAct_9fa48("967") ? /\s/g : (stryCov_9fa48("967", "968"), /\s+/g), stryMutAct_9fa48("969") ? "" : (stryCov_9fa48("969"), '-')));
      if (stryMutAct_9fa48("972") ? false : stryMutAct_9fa48("971") ? true : stryMutAct_9fa48("970") ? /^[a-z0-9]+(-[a-z0-9]+)*$/.test(normalized) : (stryCov_9fa48("970", "971", "972"), !(stryMutAct_9fa48("979") ? /^[a-z0-9]+(-[^a-z0-9]+)*$/ : stryMutAct_9fa48("978") ? /^[a-z0-9]+(-[a-z0-9])*$/ : stryMutAct_9fa48("977") ? /^[a-z0-9]+(-[a-z0-9]+)$/ : stryMutAct_9fa48("976") ? /^[^a-z0-9]+(-[a-z0-9]+)*$/ : stryMutAct_9fa48("975") ? /^[a-z0-9](-[a-z0-9]+)*$/ : stryMutAct_9fa48("974") ? /^[a-z0-9]+(-[a-z0-9]+)*/ : stryMutAct_9fa48("973") ? /[a-z0-9]+(-[a-z0-9]+)*$/ : (stryCov_9fa48("973", "974", "975", "976", "977", "978", "979"), /^[a-z0-9]+(-[a-z0-9]+)*$/)).test(normalized))) {
        if (stryMutAct_9fa48("980")) {
          {}
        } else {
          stryCov_9fa48("980");
          throw new InvalidSlugError(input);
        }
      }
      return new Slug(normalized);
    }
  }
}