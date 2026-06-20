// @ts-nocheck
export type IssuedRefreshToken = {
  plainText: string;
  tokenHash: string;
};
export interface RefreshTokenCodec {
  generate(): IssuedRefreshToken;
  digest(token: string): string;
}
export interface RefreshTokenRepository {
  create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;
  rotate(input: {
    presentedHash: string;
    replacementHash: string;
    now: Date;
    replacementExpiresAt: Date;
  }): Promise<{
    userId: string;
  } | null>;
  revokeByHash(tokenHash: string): Promise<void>;
}
export interface Clock {
  now(): Date;
}