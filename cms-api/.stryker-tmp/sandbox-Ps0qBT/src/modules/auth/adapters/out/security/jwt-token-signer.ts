// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
import { SignJWT } from 'jose';
import type { AccessTokenPayload, TokenSigner } from '../../../application/ports/out/token-signer.port.js';
export type JwtTokenSignerConfig = {
  secret: string;
  accessTtlSeconds: number;
  issuer: string;
  audience: string;
};
export class JwtTokenSigner implements TokenSigner {
  private readonly signingKey: Uint8Array;
  constructor(private readonly config: JwtTokenSignerConfig) {
    if (stryMutAct_9fa48("124")) {
      {}
    } else {
      stryCov_9fa48("124");
      this.signingKey = new TextEncoder().encode(config.secret);
    }
  }
  signAccessToken(payload: AccessTokenPayload): Promise<string> {
    if (stryMutAct_9fa48("125")) {
      {}
    } else {
      stryCov_9fa48("125");
      return new SignJWT(stryMutAct_9fa48("126") ? {} : (stryCov_9fa48("126"), {
        role: payload.role
      })).setProtectedHeader(stryMutAct_9fa48("127") ? {} : (stryCov_9fa48("127"), {
        alg: stryMutAct_9fa48("128") ? "" : (stryCov_9fa48("128"), 'HS256'),
        typ: stryMutAct_9fa48("129") ? "" : (stryCov_9fa48("129"), 'JWT')
      })).setSubject(payload.userId).setIssuedAt().setIssuer(this.config.issuer).setAudience(this.config.audience).setExpirationTime(stryMutAct_9fa48("130") ? `` : (stryCov_9fa48("130"), `${this.config.accessTtlSeconds}s`)).sign(this.signingKey);
    }
  }
}