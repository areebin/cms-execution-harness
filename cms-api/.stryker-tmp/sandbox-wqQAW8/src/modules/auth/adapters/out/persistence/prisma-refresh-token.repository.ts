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
import type { PrismaClient } from '@prisma/client';
import type { RefreshTokenRepository } from '../../../application/ports/out/refresh-token-repository.port.js';
export class PrismaRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}
  async create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    if (stryMutAct_9fa48("63")) {
      {}
    } else {
      stryCov_9fa48("63");
      await this.prisma.refreshToken.create(stryMutAct_9fa48("64") ? {} : (stryCov_9fa48("64"), {
        data: input
      }));
    }
  }
  rotate(input: {
    presentedHash: string;
    replacementHash: string;
    now: Date;
    replacementExpiresAt: Date;
  }): Promise<{
    userId: string;
  } | null> {
    if (stryMutAct_9fa48("65")) {
      {}
    } else {
      stryCov_9fa48("65");
      return this.prisma.$transaction(async transaction => {
        if (stryMutAct_9fa48("66")) {
          {}
        } else {
          stryCov_9fa48("66");
          const current = await transaction.refreshToken.findUnique(stryMutAct_9fa48("67") ? {} : (stryCov_9fa48("67"), {
            where: stryMutAct_9fa48("68") ? {} : (stryCov_9fa48("68"), {
              tokenHash: input.presentedHash
            }),
            select: stryMutAct_9fa48("69") ? {} : (stryCov_9fa48("69"), {
              id: stryMutAct_9fa48("70") ? false : (stryCov_9fa48("70"), true),
              userId: stryMutAct_9fa48("71") ? false : (stryCov_9fa48("71"), true),
              revokedAt: stryMutAct_9fa48("72") ? false : (stryCov_9fa48("72"), true),
              expiresAt: stryMutAct_9fa48("73") ? false : (stryCov_9fa48("73"), true)
            })
          }));
          if (stryMutAct_9fa48("76") ? (current === null || current.revokedAt !== null) && current.expiresAt.getTime() <= input.now.getTime() : stryMutAct_9fa48("75") ? false : stryMutAct_9fa48("74") ? true : (stryCov_9fa48("74", "75", "76"), (stryMutAct_9fa48("78") ? current === null && current.revokedAt !== null : stryMutAct_9fa48("77") ? false : (stryCov_9fa48("77", "78"), (stryMutAct_9fa48("80") ? current !== null : stryMutAct_9fa48("79") ? false : (stryCov_9fa48("79", "80"), current === null)) || (stryMutAct_9fa48("82") ? current.revokedAt === null : stryMutAct_9fa48("81") ? false : (stryCov_9fa48("81", "82"), current.revokedAt !== null)))) || (stryMutAct_9fa48("85") ? current.expiresAt.getTime() > input.now.getTime() : stryMutAct_9fa48("84") ? current.expiresAt.getTime() < input.now.getTime() : stryMutAct_9fa48("83") ? false : (stryCov_9fa48("83", "84", "85"), current.expiresAt.getTime() <= input.now.getTime())))) {
            if (stryMutAct_9fa48("86")) {
              {}
            } else {
              stryCov_9fa48("86");
              return null;
            }
          }
          const claimed = await transaction.refreshToken.updateMany(stryMutAct_9fa48("87") ? {} : (stryCov_9fa48("87"), {
            where: stryMutAct_9fa48("88") ? {} : (stryCov_9fa48("88"), {
              id: current.id,
              revokedAt: null,
              expiresAt: stryMutAct_9fa48("89") ? {} : (stryCov_9fa48("89"), {
                gt: input.now
              })
            }),
            data: stryMutAct_9fa48("90") ? {} : (stryCov_9fa48("90"), {
              revokedAt: input.now,
              replacedByHash: input.replacementHash
            })
          }));
          if (stryMutAct_9fa48("93") ? claimed.count === 1 : stryMutAct_9fa48("92") ? false : stryMutAct_9fa48("91") ? true : (stryCov_9fa48("91", "92", "93"), claimed.count !== 1)) {
            if (stryMutAct_9fa48("94")) {
              {}
            } else {
              stryCov_9fa48("94");
              return null;
            }
          }
          await transaction.refreshToken.create(stryMutAct_9fa48("95") ? {} : (stryCov_9fa48("95"), {
            data: stryMutAct_9fa48("96") ? {} : (stryCov_9fa48("96"), {
              userId: current.userId,
              tokenHash: input.replacementHash,
              expiresAt: input.replacementExpiresAt
            })
          }));
          return stryMutAct_9fa48("97") ? {} : (stryCov_9fa48("97"), {
            userId: current.userId
          });
        }
      });
    }
  }
  async revokeByHash(tokenHash: string): Promise<void> {
    if (stryMutAct_9fa48("98")) {
      {}
    } else {
      stryCov_9fa48("98");
      await this.prisma.refreshToken.updateMany(stryMutAct_9fa48("99") ? {} : (stryCov_9fa48("99"), {
        where: stryMutAct_9fa48("100") ? {} : (stryCov_9fa48("100"), {
          tokenHash,
          revokedAt: null
        }),
        data: stryMutAct_9fa48("101") ? {} : (stryCov_9fa48("101"), {
          revokedAt: new Date()
        })
      }));
    }
  }
}