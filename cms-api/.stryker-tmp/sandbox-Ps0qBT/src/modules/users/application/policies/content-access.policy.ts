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
type ContentOwnershipDecision = {
  role: UserRole;
  actorId: string;
  authorId: string;
};
type MediaOwnershipDecision = {
  role: UserRole;
  actorId: string;
  ownerId: string;
};
export class ContentAccessPolicy {
  canCreateContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1215")) {
      {}
    } else {
      stryCov_9fa48("1215");
      return this.isStaffRole(role);
    }
  }
  canEditContent(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1216")) {
      {}
    } else {
      stryCov_9fa48("1216");
      return stryMutAct_9fa48("1219") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.authorId) : stryMutAct_9fa48("1218") ? false : stryMutAct_9fa48("1217") ? true : (stryCov_9fa48("1217", "1218", "1219"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId));
    }
  }
  canSubmitForReview(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1220")) {
      {}
    } else {
      stryCov_9fa48("1220");
      return this.canEditContent(decision);
    }
  }
  canReadDraft(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1221")) {
      {}
    } else {
      stryCov_9fa48("1221");
      return stryMutAct_9fa48("1224") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.authorId) : stryMutAct_9fa48("1223") ? false : stryMutAct_9fa48("1222") ? true : (stryCov_9fa48("1222", "1223", "1224"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId));
    }
  }
  canPublishContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1225")) {
      {}
    } else {
      stryCov_9fa48("1225");
      return this.canManageAnyContent(role);
    }
  }
  canDeleteContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1226")) {
      {}
    } else {
      stryCov_9fa48("1226");
      return this.canManageAnyContent(role);
    }
  }
  canDeleteMedia(decision: MediaOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1227")) {
      {}
    } else {
      stryCov_9fa48("1227");
      return stryMutAct_9fa48("1230") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.ownerId) : stryMutAct_9fa48("1229") ? false : stryMutAct_9fa48("1228") ? true : (stryCov_9fa48("1228", "1229", "1230"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.ownerId));
    }
  }
  private canManageAnyContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1231")) {
      {}
    } else {
      stryCov_9fa48("1231");
      return stryMutAct_9fa48("1234") ? role === UserRole.Admin && role === UserRole.Editor : stryMutAct_9fa48("1233") ? false : stryMutAct_9fa48("1232") ? true : (stryCov_9fa48("1232", "1233", "1234"), (stryMutAct_9fa48("1236") ? role !== UserRole.Admin : stryMutAct_9fa48("1235") ? false : (stryCov_9fa48("1235", "1236"), role === UserRole.Admin)) || (stryMutAct_9fa48("1238") ? role !== UserRole.Editor : stryMutAct_9fa48("1237") ? false : (stryCov_9fa48("1237", "1238"), role === UserRole.Editor)));
    }
  }
  private isStaffRole(role: UserRole): boolean {
    if (stryMutAct_9fa48("1239")) {
      {}
    } else {
      stryCov_9fa48("1239");
      return stryMutAct_9fa48("1242") ? (role === UserRole.Admin || role === UserRole.Editor) && role === UserRole.Author : stryMutAct_9fa48("1241") ? false : stryMutAct_9fa48("1240") ? true : (stryCov_9fa48("1240", "1241", "1242"), (stryMutAct_9fa48("1244") ? role === UserRole.Admin && role === UserRole.Editor : stryMutAct_9fa48("1243") ? false : (stryCov_9fa48("1243", "1244"), (stryMutAct_9fa48("1246") ? role !== UserRole.Admin : stryMutAct_9fa48("1245") ? false : (stryCov_9fa48("1245", "1246"), role === UserRole.Admin)) || (stryMutAct_9fa48("1248") ? role !== UserRole.Editor : stryMutAct_9fa48("1247") ? false : (stryCov_9fa48("1247", "1248"), role === UserRole.Editor)))) || (stryMutAct_9fa48("1250") ? role !== UserRole.Author : stryMutAct_9fa48("1249") ? false : (stryCov_9fa48("1249", "1250"), role === UserRole.Author)));
    }
  }
  private isOwner(actorId: string, ownerId: string): boolean {
    if (stryMutAct_9fa48("1251")) {
      {}
    } else {
      stryCov_9fa48("1251");
      return stryMutAct_9fa48("1254") ? actorId !== ownerId : stryMutAct_9fa48("1253") ? false : stryMutAct_9fa48("1252") ? true : (stryCov_9fa48("1252", "1253", "1254"), actorId === ownerId);
    }
  }
}