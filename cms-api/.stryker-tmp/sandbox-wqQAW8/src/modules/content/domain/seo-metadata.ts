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
export class InvalidSeoMetadataError extends Error {
  constructor(message: string) {
    if (stryMutAct_9fa48("942")) {
      {}
    } else {
      stryCov_9fa48("942");
      super(message);
      this.name = stryMutAct_9fa48("943") ? "" : (stryCov_9fa48("943"), 'InvalidSeoMetadataError');
    }
  }
}
export type SeoMetadataInput = {
  title: string;
  description: string;
};
export class SeoMetadata {
  private constructor(public readonly title: string, public readonly description: string) {
    if (stryMutAct_9fa48("944")) {
      {}
    } else {
      stryCov_9fa48("944");
      Object.freeze(this);
    }
  }
  static create(input: SeoMetadataInput): SeoMetadata {
    if (stryMutAct_9fa48("945")) {
      {}
    } else {
      stryCov_9fa48("945");
      const title = stryMutAct_9fa48("946") ? input.title : (stryCov_9fa48("946"), input.title.trim());
      const description = stryMutAct_9fa48("947") ? input.description : (stryCov_9fa48("947"), input.description.trim());
      if (stryMutAct_9fa48("951") ? title.length <= 70 : stryMutAct_9fa48("950") ? title.length >= 70 : stryMutAct_9fa48("949") ? false : stryMutAct_9fa48("948") ? true : (stryCov_9fa48("948", "949", "950", "951"), title.length > 70)) {
        if (stryMutAct_9fa48("952")) {
          {}
        } else {
          stryCov_9fa48("952");
          throw new InvalidSeoMetadataError(stryMutAct_9fa48("953") ? "" : (stryCov_9fa48("953"), 'SEO title must be 70 characters or fewer'));
        }
      }
      if (stryMutAct_9fa48("957") ? description.length <= 160 : stryMutAct_9fa48("956") ? description.length >= 160 : stryMutAct_9fa48("955") ? false : stryMutAct_9fa48("954") ? true : (stryCov_9fa48("954", "955", "956", "957"), description.length > 160)) {
        if (stryMutAct_9fa48("958")) {
          {}
        } else {
          stryCov_9fa48("958");
          throw new InvalidSeoMetadataError(stryMutAct_9fa48("959") ? "" : (stryCov_9fa48("959"), 'SEO description must be 160 characters or fewer'));
        }
      }
      return new SeoMetadata(title, description);
    }
  }
}