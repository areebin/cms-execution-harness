// @ts-nocheck
export type AccessTokenPayload = {
  userId: string;
  role: string;
};
export interface TokenSigner {
  signAccessToken(payload: AccessTokenPayload): Promise<string>;
}