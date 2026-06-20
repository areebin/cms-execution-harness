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
    if (stryMutAct_9fa48("1114")) {
      {}
    } else {
      stryCov_9fa48("1114");
      return this.isStaffRole(role);
    }
  }
  canEditContent(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1115")) {
      {}
    } else {
      stryCov_9fa48("1115");
      return stryMutAct_9fa48("1118") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.authorId) : stryMutAct_9fa48("1117") ? false : stryMutAct_9fa48("1116") ? true : (stryCov_9fa48("1116", "1117", "1118"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId));
    }
  }
  canSubmitForReview(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1119")) {
      {}
    } else {
      stryCov_9fa48("1119");
      return this.canEditContent(decision);
    }
  }
  canReadDraft(decision: ContentOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1120")) {
      {}
    } else {
      stryCov_9fa48("1120");
      return stryMutAct_9fa48("1123") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.authorId) : stryMutAct_9fa48("1122") ? false : stryMutAct_9fa48("1121") ? true : (stryCov_9fa48("1121", "1122", "1123"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId));
    }
  }
  canPublishContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1124")) {
      {}
    } else {
      stryCov_9fa48("1124");
      return this.canManageAnyContent(role);
    }
  }
  canDeleteContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1125")) {
      {}
    } else {
      stryCov_9fa48("1125");
      return this.canManageAnyContent(role);
    }
  }
  canDeleteMedia(decision: MediaOwnershipDecision): boolean {
    if (stryMutAct_9fa48("1126")) {
      {}
    } else {
      stryCov_9fa48("1126");
      return stryMutAct_9fa48("1129") ? this.canManageAnyContent(decision.role) && this.isOwner(decision.actorId, decision.ownerId) : stryMutAct_9fa48("1128") ? false : stryMutAct_9fa48("1127") ? true : (stryCov_9fa48("1127", "1128", "1129"), this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.ownerId));
    }
  }
  private canManageAnyContent(role: UserRole): boolean {
    if (stryMutAct_9fa48("1130")) {
      {}
    } else {
      stryCov_9fa48("1130");
      return stryMutAct_9fa48("1133") ? role === UserRole.Admin && role === UserRole.Editor : stryMutAct_9fa48("1132") ? false : stryMutAct_9fa48("1131") ? true : (stryCov_9fa48("1131", "1132", "1133"), (stryMutAct_9fa48("1135") ? role !== UserRole.Admin : stryMutAct_9fa48("1134") ? false : (stryCov_9fa48("1134", "1135"), role === UserRole.Admin)) || (stryMutAct_9fa48("1137") ? role !== UserRole.Editor : stryMutAct_9fa48("1136") ? false : (stryCov_9fa48("1136", "1137"), role === UserRole.Editor)));
    }
  }
  private isStaffRole(role: UserRole): boolean {
    if (stryMutAct_9fa48("1138")) {
      {}
    } else {
      stryCov_9fa48("1138");
      return stryMutAct_9fa48("1141") ? (role === UserRole.Admin || role === UserRole.Editor) && role === UserRole.Author : stryMutAct_9fa48("1140") ? false : stryMutAct_9fa48("1139") ? true : (stryCov_9fa48("1139", "1140", "1141"), (stryMutAct_9fa48("1143") ? role === UserRole.Admin && role === UserRole.Editor : stryMutAct_9fa48("1142") ? false : (stryCov_9fa48("1142", "1143"), (stryMutAct_9fa48("1145") ? role !== UserRole.Admin : stryMutAct_9fa48("1144") ? false : (stryCov_9fa48("1144", "1145"), role === UserRole.Admin)) || (stryMutAct_9fa48("1147") ? role !== UserRole.Editor : stryMutAct_9fa48("1146") ? false : (stryCov_9fa48("1146", "1147"), role === UserRole.Editor)))) || (stryMutAct_9fa48("1149") ? role !== UserRole.Author : stryMutAct_9fa48("1148") ? false : (stryCov_9fa48("1148", "1149"), role === UserRole.Author)));
    }
  }
  private isOwner(actorId: string, ownerId: string): boolean {
    if (stryMutAct_9fa48("1150")) {
      {}
    } else {
      stryCov_9fa48("1150");
      return stryMutAct_9fa48("1153") ? actorId !== ownerId : stryMutAct_9fa48("1152") ? false : stryMutAct_9fa48("1151") ? true : (stryCov_9fa48("1151", "1152", "1153"), actorId === ownerId);
    }
  }
}