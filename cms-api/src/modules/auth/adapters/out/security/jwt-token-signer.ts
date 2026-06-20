import { SignJWT } from 'jose';

import type {
  AccessTokenPayload,
  TokenSigner
} from '../../../application/ports/out/token-signer.port.js';

export type JwtTokenSignerConfig = {
  secret: string;
  accessTtlSeconds: number;
  issuer: string;
  audience: string;
};

export class JwtTokenSigner implements TokenSigner {
  private readonly signingKey: Uint8Array;

  constructor(private readonly config: JwtTokenSignerConfig) {
    this.signingKey = new TextEncoder().encode(config.secret);
  }

  signAccessToken(payload: AccessTokenPayload): Promise<string> {
    return new SignJWT({ role: payload.role })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject(payload.userId)
      .setIssuedAt()
      .setIssuer(this.config.issuer)
      .setAudience(this.config.audience)
      .setExpirationTime(`${this.config.accessTtlSeconds}s`)
      .sign(this.signingKey);
  }
}
