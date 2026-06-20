import { argon2id, hash, verify } from 'argon2';

import type { PasswordHasher } from '../../../application/ports/out/password-hasher.port.js';

export class Argon2PasswordHasher implements PasswordHasher {
  async hash(plainTextPassword: string): Promise<string> {
    return hash(plainTextPassword, {
      type: argon2id,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1
    });
  }

  async verify(plainTextPassword: string, passwordHash: string): Promise<boolean> {
    return verify(passwordHash, plainTextPassword);
  }
}
