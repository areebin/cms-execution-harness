export type VerifiedAccessToken = {
  userId: string;
  role: string;
};

export interface AccessTokenVerifier {
  verifyAccessToken(token: string): Promise<VerifiedAccessToken>;
}

export class AccessTokenVerificationError extends Error {
  constructor() {
    super('Access token is invalid');
    this.name = 'AccessTokenVerificationError';
  }
}
