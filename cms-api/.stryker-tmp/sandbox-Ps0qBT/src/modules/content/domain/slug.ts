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
    if (stryMutAct_9fa48("1061")) {
      {}
    } else {
      stryCov_9fa48("1061");
      super(stryMutAct_9fa48("1062") ? `` : (stryCov_9fa48("1062"), `Invalid slug: ${value}`));
      this.name = stryMutAct_9fa48("1063") ? "" : (stryCov_9fa48("1063"), 'InvalidSlugError');
    }
  }
}
export class Slug {
  private constructor(public readonly value: string) {
    if (stryMutAct_9fa48("1064")) {
      {}
    } else {
      stryCov_9fa48("1064");
      Object.freeze(this);
    }
  }
  static create(input: string): Slug {
    if (stryMutAct_9fa48("1065")) {
      {}
    } else {
      stryCov_9fa48("1065");
      const normalized = stryMutAct_9fa48("1067") ? input.toLowerCase().replace(/\s+/g, '-') : stryMutAct_9fa48("1066") ? input.trim().toUpperCase().replace(/\s+/g, '-') : (stryCov_9fa48("1066", "1067"), input.trim().toLowerCase().replace(stryMutAct_9fa48("1069") ? /\S+/g : stryMutAct_9fa48("1068") ? /\s/g : (stryCov_9fa48("1068", "1069"), /\s+/g), stryMutAct_9fa48("1070") ? "" : (stryCov_9fa48("1070"), '-')));
      if (stryMutAct_9fa48("1073") ? false : stryMutAct_9fa48("1072") ? true : stryMutAct_9fa48("1071") ? /^[a-z0-9]+(-[a-z0-9]+)*$/.test(normalized) : (stryCov_9fa48("1071", "1072", "1073"), !(stryMutAct_9fa48("1080") ? /^[a-z0-9]+(-[^a-z0-9]+)*$/ : stryMutAct_9fa48("1079") ? /^[a-z0-9]+(-[a-z0-9])*$/ : stryMutAct_9fa48("1078") ? /^[a-z0-9]+(-[a-z0-9]+)$/ : stryMutAct_9fa48("1077") ? /^[^a-z0-9]+(-[a-z0-9]+)*$/ : stryMutAct_9fa48("1076") ? /^[a-z0-9](-[a-z0-9]+)*$/ : stryMutAct_9fa48("1075") ? /^[a-z0-9]+(-[a-z0-9]+)*/ : stryMutAct_9fa48("1074") ? /[a-z0-9]+(-[a-z0-9]+)*$/ : (stryCov_9fa48("1074", "1075", "1076", "1077", "1078", "1079", "1080"), /^[a-z0-9]+(-[a-z0-9]+)*$/)).test(normalized))) {
        if (stryMutAct_9fa48("1081")) {
          {}
        } else {
          stryCov_9fa48("1081");
          throw new InvalidSlugError(input);
        }
      }
      return new Slug(normalized);
    }
  }
}