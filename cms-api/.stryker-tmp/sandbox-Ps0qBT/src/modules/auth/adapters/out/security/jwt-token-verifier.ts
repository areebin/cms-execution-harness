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
import { jwtVerify } from 'jose';
import type { AccessTokenVerifier, VerifiedAccessToken } from '../../../../../shared/auth/access-token-verifier.port.js';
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
    if (stryMutAct_9fa48("131")) {
      {}
    } else {
      stryCov_9fa48("131");
      this.verificationKey = new TextEncoder().encode(config.secret);
    }
  }
  async verifyAccessToken(token: string): Promise<VerifiedAccessToken> {
    if (stryMutAct_9fa48("132")) {
      {}
    } else {
      stryCov_9fa48("132");
      try {
        if (stryMutAct_9fa48("133")) {
          {}
        } else {
          stryCov_9fa48("133");
          const verified = await jwtVerify(token, this.verificationKey, stryMutAct_9fa48("134") ? {} : (stryCov_9fa48("134"), {
            issuer: this.config.issuer,
            audience: this.config.audience
          }));
          const role = verified.payload.role;
          if (stryMutAct_9fa48("137") ? typeof verified.payload.sub !== 'string' && typeof role !== 'string' : stryMutAct_9fa48("136") ? false : stryMutAct_9fa48("135") ? true : (stryCov_9fa48("135", "136", "137"), (stryMutAct_9fa48("139") ? typeof verified.payload.sub === 'string' : stryMutAct_9fa48("138") ? false : (stryCov_9fa48("138", "139"), typeof verified.payload.sub !== (stryMutAct_9fa48("140") ? "" : (stryCov_9fa48("140"), 'string')))) || (stryMutAct_9fa48("142") ? typeof role === 'string' : stryMutAct_9fa48("141") ? false : (stryCov_9fa48("141", "142"), typeof role !== (stryMutAct_9fa48("143") ? "" : (stryCov_9fa48("143"), 'string')))))) {
            if (stryMutAct_9fa48("144")) {
              {}
            } else {
              stryCov_9fa48("144");
              throw new AccessTokenVerificationError();
            }
          }
          return stryMutAct_9fa48("145") ? {} : (stryCov_9fa48("145"), {
            userId: verified.payload.sub,
            role
          });
        }
      } catch {
        if (stryMutAct_9fa48("146")) {
          {}
        } else {
          stryCov_9fa48("146");
          throw new AccessTokenVerificationError();
        }
      }
    }
  }
}