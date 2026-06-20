import { jwtVerify } from 'jose';

import type {
  AccessTokenVerifier,
  VerifiedAccessToken
} from '../../../../../shared/auth/access-token-verifier.port.js';
import { AccessTokenVerificationError } from '../../../../../shared/auth/access-token-verifier.port.js';

export { AccessTokenVerificationError as InvalidAccessTokenError } from '../../../../../shared/auth/access-token-verifier.port.js';

export type JwtTokenVerifierConfig = {
  secret: string;
  accessTtlSeconds: number;
  issuer: string;
  audience: string;
};

export class JwtTokenVerifier implements AccessTokenVerifier {
  private readonly verificationKey: Uint8Array;

  constructor(private readonly config: JwtTokenVerifierConfig) {
    this.verificationKey = new TextEncoder().encode(config.secret);
  }

  async verifyAccessToken(token: string): Promise<VerifiedAccessToken> {
    try {
      const verified = await jwtVerify(token, this.verificationKey, {
        issuer: this.config.issuer,
        audience: this.config.audience
      });
      const role = verified.payload.role;
      if (typeof verified.payload.sub !== 'string' || typeof role !== 'string') {
        throw new AccessTokenVerificationError();
      }
      return { userId: verified.payload.sub, role };
    } catch {
      throw new AccessTokenVerificationError();
    }
  }
}
