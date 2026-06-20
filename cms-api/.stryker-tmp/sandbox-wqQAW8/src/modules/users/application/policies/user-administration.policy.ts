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
    if (stryMutAct_9fa48("1154")) {
      {}
    } else {
      stryCov_9fa48("1154");
      return stryMutAct_9fa48("1157") ? role !== UserRole.Admin : stryMutAct_9fa48("1156") ? false : stryMutAct_9fa48("1155") ? true : (stryCov_9fa48("1155", "1156", "1157"), role === UserRole.Admin);
    }
  }
  canViewAuditLog(role: UserRole): boolean {
    if (stryMutAct_9fa48("1158")) {
      {}
    } else {
      stryCov_9fa48("1158");
      return stryMutAct_9fa48("1161") ? role !== UserRole.Admin : stryMutAct_9fa48("1160") ? false : stryMutAct_9fa48("1159") ? true : (stryCov_9fa48("1159", "1160", "1161"), role === UserRole.Admin);
    }
  }
  canRemoveAdmin(decision: RemoveAdminDecision): boolean {
    if (stryMutAct_9fa48("1162")) {
      {}
    } else {
      stryCov_9fa48("1162");
      if (stryMutAct_9fa48("1165") ? false : stryMutAct_9fa48("1164") ? true : stryMutAct_9fa48("1163") ? this.canManageUsers(decision.actorRole) : (stryCov_9fa48("1163", "1164", "1165"), !this.canManageUsers(decision.actorRole))) {
        if (stryMutAct_9fa48("1166")) {
          {}
        } else {
          stryCov_9fa48("1166");
          return stryMutAct_9fa48("1167") ? true : (stryCov_9fa48("1167"), false);
        }
      }
      if (stryMutAct_9fa48("1170") ? decision.targetRole === UserRole.Admin : stryMutAct_9fa48("1169") ? false : stryMutAct_9fa48("1168") ? true : (stryCov_9fa48("1168", "1169", "1170"), decision.targetRole !== UserRole.Admin)) {
        if (stryMutAct_9fa48("1171")) {
          {}
        } else {
          stryCov_9fa48("1171");
          return stryMutAct_9fa48("1172") ? false : (stryCov_9fa48("1172"), true);
        }
      }
      return stryMutAct_9fa48("1176") ? decision.activeAdminCount <= 1 : stryMutAct_9fa48("1175") ? decision.activeAdminCount >= 1 : stryMutAct_9fa48("1174") ? false : stryMutAct_9fa48("1173") ? true : (stryCov_9fa48("1173", "1174", "1175", "1176"), decision.activeAdminCount > 1);
    }
  }
}