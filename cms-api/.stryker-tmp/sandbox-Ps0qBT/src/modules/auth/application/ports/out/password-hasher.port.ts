// @ts-nocheck
export interface PasswordHasher {
  verify(plainTextPassword: string, passwordHash: string): Promise<boolean>;
}