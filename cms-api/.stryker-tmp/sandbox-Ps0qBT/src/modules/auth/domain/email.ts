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
export class Email {
  private constructor(readonly value: string) {}
  static create(raw: string): Email {
    if (stryMutAct_9fa48("191")) {
      {}
    } else {
      stryCov_9fa48("191");
      const normalized = stryMutAct_9fa48("193") ? raw.toLowerCase() : stryMutAct_9fa48("192") ? raw.trim().toUpperCase() : (stryCov_9fa48("192", "193"), raw.trim().toLowerCase());
      if (stryMutAct_9fa48("196") ? false : stryMutAct_9fa48("195") ? true : stryMutAct_9fa48("194") ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) : (stryCov_9fa48("194", "195", "196"), !(stryMutAct_9fa48("207") ? /^[^\s@]+@[^\s@]+\.[^\S@]+$/ : stryMutAct_9fa48("206") ? /^[^\s@]+@[^\s@]+\.[\s@]+$/ : stryMutAct_9fa48("205") ? /^[^\s@]+@[^\s@]+\.[^\s@]$/ : stryMutAct_9fa48("204") ? /^[^\s@]+@[^\S@]+\.[^\s@]+$/ : stryMutAct_9fa48("203") ? /^[^\s@]+@[\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("202") ? /^[^\s@]+@[^\s@]\.[^\s@]+$/ : stryMutAct_9fa48("201") ? /^[^\S@]+@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("200") ? /^[\s@]+@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("199") ? /^[^\s@]@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("198") ? /^[^\s@]+@[^\s@]+\.[^\s@]+/ : stryMutAct_9fa48("197") ? /[^\s@]+@[^\s@]+\.[^\s@]+$/ : (stryCov_9fa48("197", "198", "199", "200", "201", "202", "203", "204", "205", "206", "207"), /^[^\s@]+@[^\s@]+\.[^\s@]+$/)).test(normalized))) {
        if (stryMutAct_9fa48("208")) {
          {}
        } else {
          stryCov_9fa48("208");
          throw new Error(stryMutAct_9fa48("209") ? "" : (stryCov_9fa48("209"), 'Invalid email address'));
        }
      }
      return new Email(normalized);
    }
  }
}