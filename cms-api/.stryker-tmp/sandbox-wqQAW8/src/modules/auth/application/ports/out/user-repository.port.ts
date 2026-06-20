// @ts-nocheck
export type AuthUserStatus = 'active' | 'deactivated';
export type AuthUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: string;
  status: AuthUserStatus;
};
export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findById(id: string): Promise<AuthUser | null>;
}