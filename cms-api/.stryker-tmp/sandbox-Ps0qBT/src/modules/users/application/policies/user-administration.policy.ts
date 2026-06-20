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
import { UserRole } from '../../domain/user-role.js';
type RemoveAdminDecision = {
  actorRole: UserRole;
  targetRole: UserRole;
  activeAdminCount: number;
};
export class UserAdministrationPolicy {
  canManageUsers(role: UserRole): boolean {
    if (stryMutAct_9fa48("1255")) {
      {}
    } else {
      stryCov_9fa48("1255");
      return stryMutAct_9fa48("1258") ? role !== UserRole.Admin : stryMutAct_9fa48("1257") ? false : stryMutAct_9fa48("1256") ? true : (stryCov_9fa48("1256", "1257", "1258"), role === UserRole.Admin);
    }
  }
  canViewAuditLog(role: UserRole): boolean {
    if (stryMutAct_9fa48("1259")) {
      {}
    } else {
      stryCov_9fa48("1259");
      return stryMutAct_9fa48("1262") ? role !== UserRole.Admin : stryMutAct_9fa48("1261") ? false : stryMutAct_9fa48("1260") ? true : (stryCov_9fa48("1260", "1261", "1262"), role === UserRole.Admin);
    }
  }
  canRemoveAdmin(decision: RemoveAdminDecision): boolean {
    if (stryMutAct_9fa48("1263")) {
      {}
    } else {
      stryCov_9fa48("1263");
      if (stryMutAct_9fa48("1266") ? false : stryMutAct_9fa48("1265") ? true : stryMutAct_9fa48("1264") ? this.canManageUsers(decision.actorRole) : (stryCov_9fa48("1264", "1265", "1266"), !this.canManageUsers(decision.actorRole))) {
        if (stryMutAct_9fa48("1267")) {
          {}
        } else {
          stryCov_9fa48("1267");
          return stryMutAct_9fa48("1268") ? true : (stryCov_9fa48("1268"), false);
        }
      }
      if (stryMutAct_9fa48("1271") ? decision.targetRole === UserRole.Admin : stryMutAct_9fa48("1270") ? false : stryMutAct_9fa48("1269") ? true : (stryCov_9fa48("1269", "1270", "1271"), decision.targetRole !== UserRole.Admin)) {
        if (stryMutAct_9fa48("1272")) {
          {}
        } else {
          stryCov_9fa48("1272");
          return stryMutAct_9fa48("1273") ? false : (stryCov_9fa48("1273"), true);
        }
      }
      return stryMutAct_9fa48("1277") ? decision.activeAdminCount <= 1 : stryMutAct_9fa48("1276") ? decision.activeAdminCount >= 1 : stryMutAct_9fa48("1275") ? false : stryMutAct_9fa48("1274") ? true : (stryCov_9fa48("1274", "1275", "1276", "1277"), decision.activeAdminCount > 1);
    }
  }
}