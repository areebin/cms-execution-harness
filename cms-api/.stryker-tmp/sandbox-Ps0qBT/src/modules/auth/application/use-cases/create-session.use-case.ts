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
import type { Login, LoginCommand } from '../ports/in/login.port.js';
import type { CreateSession, SessionResult } from '../ports/in/session.port.js';
import type { Clock, RefreshTokenCodec, RefreshTokenRepository } from '../ports/out/refresh-token-repository.port.js';
type Dependencies = {
  login: Login;
  refreshTokens: RefreshTokenRepository;
  codec: RefreshTokenCodec;
  clock: Clock;
  refreshTtlMs: number;
};
export class CreateSessionUseCase implements CreateSession {
  constructor(private readonly dependencies: Dependencies) {}
  async execute(command: LoginCommand): Promise<SessionResult> {
    if (stryMutAct_9fa48("150")) {
      {}
    } else {
      stryCov_9fa48("150");
      const login = await this.dependencies.login.execute(command);
      const issued = this.dependencies.codec.generate();
      const expiresAt = new Date(stryMutAct_9fa48("151") ? this.dependencies.clock.now().getTime() - this.dependencies.refreshTtlMs : (stryCov_9fa48("151"), this.dependencies.clock.now().getTime() + this.dependencies.refreshTtlMs));
      await this.dependencies.refreshTokens.create(stryMutAct_9fa48("152") ? {} : (stryCov_9fa48("152"), {
        userId: login.userId,
        tokenHash: issued.tokenHash,
        expiresAt
      }));
      return stryMutAct_9fa48("153") ? {} : (stryCov_9fa48("153"), {
        ...login,
        refreshToken: issued.plainText
      });
    }
  }
}