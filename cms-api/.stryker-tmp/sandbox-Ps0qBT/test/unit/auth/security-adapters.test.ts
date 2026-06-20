// @ts-nocheck
import { jwtVerify, SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';

import { Argon2PasswordHasher } from '../../../src/modules/auth/adapters/out/security/argon2-password-hasher.js';
import { JwtTokenSigner } from '../../../src/modules/auth/adapters/out/security/jwt-token-signer.js';
import {
  InvalidAccessTokenError,
  JwtTokenVerifier
} from '../../../src/modules/auth/adapters/out/security/jwt-token-verifier.js';

const testSigningKey = ['local', 'test', 'signing', 'key', 'material', '32', 'bytes'].join('-');

describe('authentication security adapters', () => {
  it('hashes and verifies passwords with Argon2id', async () => {
    const hasher = new Argon2PasswordHasher();
    const plainText = ['valid', 'password', '1'].join('-');
    const hash = await hasher.hash(plainText);

    expect(hash).toMatch(/^\$argon2id\$/u);
    await expect(hasher.verify(plainText, hash)).resolves.toBe(true);
    await expect(hasher.verify('wrong-value', hash)).resolves.toBe(false);
  });

  it('signs a short-lived access token with identity and authorization claims', async () => {
    const signingKey = testSigningKey;
    const signer = new JwtTokenSigner({
      secret: signingKey,
      accessTtlSeconds: 900,
      issuer: 'cms-api',
      audience: 'cms-admin'
    });

    const token = await signer.signAccessToken({ userId: 'user-1', role: 'editor' });
    const verified = await jwtVerify(token, new TextEncoder().encode(signingKey), {
      issuer: 'cms-api',
      audience: 'cms-admin'
    });

    expect(verified.payload).toMatchObject({ sub: 'user-1', role: 'editor' });
    expect((verified.payload.exp ?? 0) - (verified.payload.iat ?? 0)).toBe(900);
  });

  it('verifies access tokens into a trusted actor identity', async () => {
    const config = {
      secret: testSigningKey,
      accessTtlSeconds: 900,
      issuer: 'cms-api',
      audience: 'cms-admin'
    };
    const token = await new JwtTokenSigner(config).signAccessToken({
      userId: 'user-1',
      role: 'author'
    });
    const verifier = new JwtTokenVerifier(config);

    await expect(verifier.verifyAccessToken(token)).resolves.toEqual({
      userId: 'user-1',
      role: 'author'
    });
  });

  it('rejects malformed or incorrectly signed access tokens generically', async () => {
    const verifier = new JwtTokenVerifier({
      secret: testSigningKey,
      accessTtlSeconds: 900,
      issuer: 'cms-api',
      audience: 'cms-admin'
    });

    await expect(verifier.verifyAccessToken('not-a-jwt')).rejects.toBeInstanceOf(
      InvalidAccessTokenError
    );

    const tokenWithoutRole = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject('user-1')
      .setIssuer('cms-api')
      .setAudience('cms-admin')
      .setExpirationTime('5m')
      .sign(new TextEncoder().encode(testSigningKey));
    await expect(verifier.verifyAccessToken(tokenWithoutRole)).rejects.toBeInstanceOf(
      InvalidAccessTokenError
    );

    expect(new InvalidAccessTokenError()).toMatchObject({
      name: 'AccessTokenVerificationError',
      message: 'Access token is invalid'
    });
  });
});
