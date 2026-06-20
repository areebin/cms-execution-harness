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
export class InvalidRichTextBodyError extends Error {
  constructor() {
    if (stryMutAct_9fa48("1033")) {
      {}
    } else {
      stryCov_9fa48("1033");
      super(stryMutAct_9fa48("1034") ? "" : (stryCov_9fa48("1034"), 'Rich text body must not be empty'));
      this.name = stryMutAct_9fa48("1035") ? "" : (stryCov_9fa48("1035"), 'InvalidRichTextBodyError');
    }
  }
}
export class RichTextBody {
  private constructor(public readonly value: string) {
    if (stryMutAct_9fa48("1036")) {
      {}
    } else {
      stryCov_9fa48("1036");
      Object.freeze(this);
    }
  }
  static create(input: string): RichTextBody {
    if (stryMutAct_9fa48("1037")) {
      {}
    } else {
      stryCov_9fa48("1037");
      const normalized = stryMutAct_9fa48("1038") ? input : (stryCov_9fa48("1038"), input.trim());
      if (stryMutAct_9fa48("1041") ? normalized.length !== 0 : stryMutAct_9fa48("1040") ? false : stryMutAct_9fa48("1039") ? true : (stryCov_9fa48("1039", "1040", "1041"), normalized.length === 0)) {
        if (stryMutAct_9fa48("1042")) {
          {}
        } else {
          stryCov_9fa48("1042");
          throw new InvalidRichTextBodyError();
        }
      }
      return new RichTextBody(normalized);
    }
  }
}