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
import { Email } from '../../domain/email.js';
import { AuthenticationFailedError } from '../authentication-failed.error.js';
import type { Login, LoginCommand, LoginResult } from '../ports/in/login.port.js';
import type { PasswordHasher } from '../ports/out/password-hasher.port.js';
import type { TokenSigner } from '../ports/out/token-signer.port.js';
import type { UserRepository } from '../ports/out/user-repository.port.js';
export type LoginUseCaseDependencies = {
  users: UserRepository;
  passwordHasher: PasswordHasher;
  tokenSigner: TokenSigner;
};
export class LoginUseCase implements Login {
  constructor(private readonly dependencies: LoginUseCaseDependencies) {}
  async execute(command: LoginCommand): Promise<LoginResult> {
    if (stryMutAct_9fa48("154")) {
      {}
    } else {
      stryCov_9fa48("154");
      const email = this.parseEmail(command.email);
      const user = await this.dependencies.users.findByEmail(email.value);
      if (stryMutAct_9fa48("157") ? !user && user.status !== 'active' : stryMutAct_9fa48("156") ? false : stryMutAct_9fa48("155") ? true : (stryCov_9fa48("155", "156", "157"), (stryMutAct_9fa48("158") ? user : (stryCov_9fa48("158"), !user)) || (stryMutAct_9fa48("160") ? user.status === 'active' : stryMutAct_9fa48("159") ? false : (stryCov_9fa48("159", "160"), user.status !== (stryMutAct_9fa48("161") ? "" : (stryCov_9fa48("161"), 'active')))))) {
        if (stryMutAct_9fa48("162")) {
          {}
        } else {
          stryCov_9fa48("162");
          throw new AuthenticationFailedError();
        }
      }
      const passwordMatches = await this.dependencies.passwordHasher.verify(command.password, user.passwordHash);
      if (stryMutAct_9fa48("165") ? false : stryMutAct_9fa48("164") ? true : stryMutAct_9fa48("163") ? passwordMatches : (stryCov_9fa48("163", "164", "165"), !passwordMatches)) {
        if (stryMutAct_9fa48("166")) {
          {}
        } else {
          stryCov_9fa48("166");
          throw new AuthenticationFailedError();
        }
      }
      const accessToken = await this.dependencies.tokenSigner.signAccessToken(stryMutAct_9fa48("167") ? {} : (stryCov_9fa48("167"), {
        userId: user.id,
        role: user.role
      }));
      return stryMutAct_9fa48("168") ? {} : (stryCov_9fa48("168"), {
        userId: user.id,
        role: user.role,
        accessToken
      });
    }
  }
  private parseEmail(raw: string): Email {
    if (stryMutAct_9fa48("169")) {
      {}
    } else {
      stryCov_9fa48("169");
      try {
        if (stryMutAct_9fa48("170")) {
          {}
        } else {
          stryCov_9fa48("170");
          return Email.create(raw);
        }
      } catch {
        if (stryMutAct_9fa48("171")) {
          {}
        } else {
          stryCov_9fa48("171");
          throw new AuthenticationFailedError();
        }
      }
    }
  }
}