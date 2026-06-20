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
import type { AuthUser, UserRepository } from '../../../application/ports/out/user-repository.port.js';
type PersistedAuthUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR';
  status: 'ACTIVE' | 'DEACTIVATED';
};
export interface AuthUserDataSource {
  user: {
    findUnique(query: {
      where: {
        email: string;
      } | {
        id: string;
      };
    }): Promise<PersistedAuthUser | null>;
  };
}
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly dataSource: AuthUserDataSource) {}
  async findByEmail(email: string): Promise<AuthUser | null> {
    if (stryMutAct_9fa48("102")) {
      {}
    } else {
      stryCov_9fa48("102");
      const user = await this.dataSource.user.findUnique(stryMutAct_9fa48("103") ? {} : (stryCov_9fa48("103"), {
        where: stryMutAct_9fa48("104") ? {} : (stryCov_9fa48("104"), {
          email
        })
      }));
      return this.map(user);
    }
  }
  async findById(id: string): Promise<AuthUser | null> {
    if (stryMutAct_9fa48("105")) {
      {}
    } else {
      stryCov_9fa48("105");
      const user = await this.dataSource.user.findUnique(stryMutAct_9fa48("106") ? {} : (stryCov_9fa48("106"), {
        where: stryMutAct_9fa48("107") ? {} : (stryCov_9fa48("107"), {
          id
        })
      }));
      return this.map(user);
    }
  }
  private map(user: PersistedAuthUser | null): AuthUser | null {
    if (stryMutAct_9fa48("108")) {
      {}
    } else {
      stryCov_9fa48("108");
      if (stryMutAct_9fa48("111") ? user !== null : stryMutAct_9fa48("110") ? false : stryMutAct_9fa48("109") ? true : (stryCov_9fa48("109", "110", "111"), user === null)) {
        if (stryMutAct_9fa48("112")) {
          {}
        } else {
          stryCov_9fa48("112");
          return null;
        }
      }
      return stryMutAct_9fa48("113") ? {} : (stryCov_9fa48("113"), {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        role: stryMutAct_9fa48("114") ? user.role.toUpperCase() : (stryCov_9fa48("114"), user.role.toLowerCase()),
        status: user.status.toLowerCase() as AuthUser['status']
      });
    }
  }
}