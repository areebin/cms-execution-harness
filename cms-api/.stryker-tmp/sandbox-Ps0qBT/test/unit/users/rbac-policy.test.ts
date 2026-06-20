// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { ContentAccessPolicy } from '../../../src/modules/users/application/policies/content-access.policy.js';
import { UserAdministrationPolicy } from '../../../src/modules/users/application/policies/user-administration.policy.js';
import { UserRole } from '../../../src/modules/users/domain/user-role.js';

const policy = new ContentAccessPolicy();
const userPolicy = new UserAdministrationPolicy();

describe('ContentAccessPolicy', () => {
  it('allows admins to use editor content permissions and admin-only management permissions', () => {
    expect(policy.canCreateContent(UserRole.Admin)).toBe(true);
    expect(policy.canEditContent({ role: UserRole.Admin, actorId: 'admin-1', authorId: 'author-1' })).toBe(true);
    expect(policy.canPublishContent(UserRole.Admin)).toBe(true);
    expect(userPolicy.canManageUsers(UserRole.Admin)).toBe(true);
    expect(userPolicy.canViewAuditLog(UserRole.Admin)).toBe(true);
  });

  it('allows editors to manage all content without user or audit management permissions', () => {
    expect(policy.canCreateContent(UserRole.Editor)).toBe(true);
    expect(policy.canEditContent({ role: UserRole.Editor, actorId: 'editor-1', authorId: 'author-1' })).toBe(true);
    expect(policy.canReadDraft({ role: UserRole.Editor, actorId: 'editor-1', authorId: 'author-1' })).toBe(true);
    expect(policy.canPublishContent(UserRole.Editor)).toBe(true);
    expect(userPolicy.canManageUsers(UserRole.Editor)).toBe(false);
    expect(userPolicy.canViewAuditLog(UserRole.Editor)).toBe(false);
  });

  it('allows authors to create, edit, submit, and read only their own drafts', () => {
    expect(policy.canCreateContent(UserRole.Author)).toBe(true);
    expect(policy.canEditContent({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-1' })).toBe(true);
    expect(policy.canSubmitForReview({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-1' })).toBe(true);
    expect(policy.canReadDraft({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-1' })).toBe(true);
  });

  it('denies authors access to other authors drafts and publish actions', () => {
    expect(policy.canEditContent({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-2' })).toBe(false);
    expect(policy.canSubmitForReview({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-2' })).toBe(false);
    expect(policy.canReadDraft({ role: UserRole.Author, actorId: 'author-1', authorId: 'author-2' })).toBe(false);
    expect(policy.canPublishContent(UserRole.Author)).toBe(false);
    expect(policy.canDeleteContent(UserRole.Author)).toBe(false);
  });

  it('denies content creation for unknown roles', () => {
    expect(policy.canCreateContent('viewer' as UserRole)).toBe(false);
  });

  it('allows media deletion for admins and editors, but only own media for authors', () => {
    expect(policy.canDeleteMedia({ role: UserRole.Admin, actorId: 'admin-1', ownerId: 'author-1' })).toBe(true);
    expect(policy.canDeleteMedia({ role: UserRole.Editor, actorId: 'editor-1', ownerId: 'author-1' })).toBe(true);
    expect(policy.canDeleteMedia({ role: UserRole.Author, actorId: 'author-1', ownerId: 'author-1' })).toBe(true);
    expect(policy.canDeleteMedia({ role: UserRole.Author, actorId: 'author-1', ownerId: 'author-2' })).toBe(false);
  });
});

describe('UserAdministrationPolicy', () => {
  it('prevents removing the final active admin account', () => {
    expect(userPolicy.canRemoveAdmin({ actorRole: UserRole.Admin, targetRole: UserRole.Admin, activeAdminCount: 1 })).toBe(false);
    expect(userPolicy.canRemoveAdmin({ actorRole: UserRole.Admin, targetRole: UserRole.Admin, activeAdminCount: 2 })).toBe(true);
    expect(userPolicy.canRemoveAdmin({ actorRole: UserRole.Admin, targetRole: UserRole.Author, activeAdminCount: 1 })).toBe(true);
    expect(userPolicy.canRemoveAdmin({ actorRole: UserRole.Editor, targetRole: UserRole.Admin, activeAdminCount: 2 })).toBe(false);
  });
});
