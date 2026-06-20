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
    if (stryMutAct_9fa48("1043")) {
      {}
    } else {
      stryCov_9fa48("1043");
      super(message);
      this.name = stryMutAct_9fa48("1044") ? "" : (stryCov_9fa48("1044"), 'InvalidSeoMetadataError');
    }
  }
}
export type SeoMetadataInput = {
  title: string;
  description: string;
};
export class SeoMetadata {
  private constructor(public readonly title: string, public readonly description: string) {
    if (stryMutAct_9fa48("1045")) {
      {}
    } else {
      stryCov_9fa48("1045");
      Object.freeze(this);
    }
  }
  static create(input: SeoMetadataInput): SeoMetadata {
    if (stryMutAct_9fa48("1046")) {
      {}
    } else {
      stryCov_9fa48("1046");
      const title = stryMutAct_9fa48("1047") ? input.title : (stryCov_9fa48("1047"), input.title.trim());
      const description = stryMutAct_9fa48("1048") ? input.description : (stryCov_9fa48("1048"), input.description.trim());
      if (stryMutAct_9fa48("1052") ? title.length <= 70 : stryMutAct_9fa48("1051") ? title.length >= 70 : stryMutAct_9fa48("1050") ? false : stryMutAct_9fa48("1049") ? true : (stryCov_9fa48("1049", "1050", "1051", "1052"), title.length > 70)) {
        if (stryMutAct_9fa48("1053")) {
          {}
        } else {
          stryCov_9fa48("1053");
          throw new InvalidSeoMetadataError(stryMutAct_9fa48("1054") ? "" : (stryCov_9fa48("1054"), 'SEO title must be 70 characters or fewer'));
        }
      }
      if (stryMutAct_9fa48("1058") ? description.length <= 160 : stryMutAct_9fa48("1057") ? description.length >= 160 : stryMutAct_9fa48("1056") ? false : stryMutAct_9fa48("1055") ? true : (stryCov_9fa48("1055", "1056", "1057", "1058"), description.length > 160)) {
        if (stryMutAct_9fa48("1059")) {
          {}
        } else {
          stryCov_9fa48("1059");
          throw new InvalidSeoMetadataError(stryMutAct_9fa48("1060") ? "" : (stryCov_9fa48("1060"), 'SEO description must be 160 characters or fewer'));
        }
      }
      return new SeoMetadata(title, description);
    }
  }
}