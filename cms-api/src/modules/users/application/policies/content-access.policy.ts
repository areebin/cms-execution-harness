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
    return this.isStaffRole(role);
  }

  canEditContent(decision: ContentOwnershipDecision): boolean {
    return this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId);
  }

  canSubmitForReview(decision: ContentOwnershipDecision): boolean {
    return this.canEditContent(decision);
  }

  canReadDraft(decision: ContentOwnershipDecision): boolean {
    return this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.authorId);
  }

  canPublishContent(role: UserRole): boolean {
    return this.canManageAnyContent(role);
  }

  canDeleteContent(role: UserRole): boolean {
    return this.canManageAnyContent(role);
  }

  canDeleteMedia(decision: MediaOwnershipDecision): boolean {
    return this.canManageAnyContent(decision.role) || this.isOwner(decision.actorId, decision.ownerId);
  }

  private canManageAnyContent(role: UserRole): boolean {
    return role === UserRole.Admin || role === UserRole.Editor;
  }

  private isStaffRole(role: UserRole): boolean {
    return role === UserRole.Admin || role === UserRole.Editor || role === UserRole.Author;
  }

  private isOwner(actorId: string, ownerId: string): boolean {
    return actorId === ownerId;
  }
}
