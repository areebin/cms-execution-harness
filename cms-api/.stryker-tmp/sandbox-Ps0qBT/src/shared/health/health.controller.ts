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
    if (stryMutAct_9fa48("1284")) {
      {}
    } else {
      stryCov_9fa48("1284");
      return stryMutAct_9fa48("1285") ? {} : (stryCov_9fa48("1285"), {
        status: stryMutAct_9fa48("1286") ? "" : (stryCov_9fa48("1286"), 'ok')
      });
    }
  }
  @Get('readyz')
  async ready(): Promise<{
    status: 'ready';
  }> {
    if (stryMutAct_9fa48("1287")) {
      {}
    } else {
      stryCov_9fa48("1287");
      if (stryMutAct_9fa48("1290") ? false : stryMutAct_9fa48("1289") ? true : stryMutAct_9fa48("1288") ? await this.database.check() : (stryCov_9fa48("1288", "1289", "1290"), !(await this.database.check()))) {
        if (stryMutAct_9fa48("1291")) {
          {}
        } else {
          stryCov_9fa48("1291");
          throw new ServiceUnavailableException(stryMutAct_9fa48("1292") ? {} : (stryCov_9fa48("1292"), {
            error: stryMutAct_9fa48("1293") ? {} : (stryCov_9fa48("1293"), {
              code: stryMutAct_9fa48("1294") ? "" : (stryCov_9fa48("1294"), 'not_ready'),
              message: stryMutAct_9fa48("1295") ? "" : (stryCov_9fa48("1295"), 'Critical dependencies are unavailable')
            })
          }));
        }
      }
      return stryMutAct_9fa48("1296") ? {} : (stryCov_9fa48("1296"), {
        status: stryMutAct_9fa48("1297") ? "" : (stryCov_9fa48("1297"), 'ready')
      });
    }
  }
}