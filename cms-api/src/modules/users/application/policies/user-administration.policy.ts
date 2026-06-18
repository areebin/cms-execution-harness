import { UserRole } from '../../domain/user-role.js';

type RemoveAdminDecision = {
  actorRole: UserRole;
  targetRole: UserRole;
  activeAdminCount: number;
};

export class UserAdministrationPolicy {
  canManageUsers(role: UserRole): boolean {
    return role === UserRole.Admin;
  }

  canViewAuditLog(role: UserRole): boolean {
    return role === UserRole.Admin;
  }

  canRemoveAdmin(decision: RemoveAdminDecision): boolean {
    if (!this.canManageUsers(decision.actorRole)) {
      return false;
    }
    if (decision.targetRole !== UserRole.Admin) {
      return true;
    }
    return decision.activeAdminCount > 1;
  }
}
