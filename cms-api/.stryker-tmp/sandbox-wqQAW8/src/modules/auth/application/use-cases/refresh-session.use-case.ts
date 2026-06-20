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
import { AuthenticationFailedError } from '../authentication-failed.error.js';
import type { RefreshSession, SessionResult } from '../ports/in/session.port.js';
import type { Clock, RefreshTokenCodec, RefreshTokenRepository } from '../ports/out/refresh-token-repository.port.js';
import type { TokenSigner } from '../ports/out/token-signer.port.js';
import type { UserRepository } from '../ports/out/user-repository.port.js';
type Dependencies = {
  users: UserRepository;
  refreshTokens: RefreshTokenRepository;
  codec: RefreshTokenCodec;
  clock: Clock;
  tokenSigner: TokenSigner;
  refreshTtlMs: number;
};
export class RefreshSessionUseCase implements RefreshSession {
  constructor(private readonly dependencies: Dependencies) {}
  async execute(command: {
    refreshToken: string;
  }): Promise<SessionResult> {
    if (stryMutAct_9fa48("173")) {
      {}
    } else {
      stryCov_9fa48("173");
      const now = this.dependencies.clock.now();
      const replacement = this.dependencies.codec.generate();
      const rotated = await this.dependencies.refreshTokens.rotate(stryMutAct_9fa48("174") ? {} : (stryCov_9fa48("174"), {
        presentedHash: this.dependencies.codec.digest(command.refreshToken),
        replacementHash: replacement.tokenHash,
        now,
        replacementExpiresAt: new Date(stryMutAct_9fa48("175") ? now.getTime() - this.dependencies.refreshTtlMs : (stryCov_9fa48("175"), now.getTime() + this.dependencies.refreshTtlMs))
      }));
      if (stryMutAct_9fa48("178") ? rotated !== null : stryMutAct_9fa48("177") ? false : stryMutAct_9fa48("176") ? true : (stryCov_9fa48("176", "177", "178"), rotated === null)) {
        if (stryMutAct_9fa48("179")) {
          {}
        } else {
          stryCov_9fa48("179");
          throw new AuthenticationFailedError();
        }
      }
      const user = await this.dependencies.users.findById(rotated.userId);
      if (stryMutAct_9fa48("182") ? user === null && user.status !== 'active' : stryMutAct_9fa48("181") ? false : stryMutAct_9fa48("180") ? true : (stryCov_9fa48("180", "181", "182"), (stryMutAct_9fa48("184") ? user !== null : stryMutAct_9fa48("183") ? false : (stryCov_9fa48("183", "184"), user === null)) || (stryMutAct_9fa48("186") ? user.status === 'active' : stryMutAct_9fa48("185") ? false : (stryCov_9fa48("185", "186"), user.status !== (stryMutAct_9fa48("187") ? "" : (stryCov_9fa48("187"), 'active')))))) {
        if (stryMutAct_9fa48("188")) {
          {}
        } else {
          stryCov_9fa48("188");
          throw new AuthenticationFailedError();
        }
      }
      const accessToken = await this.dependencies.tokenSigner.signAccessToken(stryMutAct_9fa48("189") ? {} : (stryCov_9fa48("189"), {
        userId: user.id,
        role: user.role
      }));
      return stryMutAct_9fa48("190") ? {} : (stryCov_9fa48("190"), {
        userId: user.id,
        role: user.role,
        accessToken,
        refreshToken: replacement.plainText
      });
    }
  }
}