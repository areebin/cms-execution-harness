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
import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
export const DATABASE_READINESS = Symbol('DATABASE_READINESS');
export interface DatabaseReadinessProbe {
  check(): Promise<boolean>;
}
@Controller()
export class HealthController {
  constructor(@Inject(DATABASE_READINESS)
  private readonly database: DatabaseReadinessProbe) {}
  @Get('healthz')
  health(): {
    status: 'ok';
  } {
    if (stryMutAct_9fa48("1183")) {
      {}
    } else {
      stryCov_9fa48("1183");
      return stryMutAct_9fa48("1184") ? {} : (stryCov_9fa48("1184"), {
        status: stryMutAct_9fa48("1185") ? "" : (stryCov_9fa48("1185"), 'ok')
      });
    }
  }
  @Get('readyz')
  async ready(): Promise<{
    status: 'ready';
  }> {
    if (stryMutAct_9fa48("1186")) {
      {}
    } else {
      stryCov_9fa48("1186");
      if (stryMutAct_9fa48("1189") ? false : stryMutAct_9fa48("1188") ? true : stryMutAct_9fa48("1187") ? await this.database.check() : (stryCov_9fa48("1187", "1188", "1189"), !(await this.database.check()))) {
        if (stryMutAct_9fa48("1190")) {
          {}
        } else {
          stryCov_9fa48("1190");
          throw new ServiceUnavailableException(stryMutAct_9fa48("1191") ? {} : (stryCov_9fa48("1191"), {
            error: stryMutAct_9fa48("1192") ? {} : (stryCov_9fa48("1192"), {
              code: stryMutAct_9fa48("1193") ? "" : (stryCov_9fa48("1193"), 'not_ready'),
              message: stryMutAct_9fa48("1194") ? "" : (stryCov_9fa48("1194"), 'Critical dependencies are unavailable')
            })
          }));
        }
      }
      return stryMutAct_9fa48("1195") ? {} : (stryCov_9fa48("1195"), {
        status: stryMutAct_9fa48("1196") ? "" : (stryCov_9fa48("1196"), 'ready')
      });
    }
  }
}