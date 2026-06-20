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
import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Inject, Post, UnauthorizedException } from '@nestjs/common';
import { z } from 'zod';
import { AuthenticationFailedError } from '../../../application/authentication-failed.error.js';
import type { LoginCommand } from '../../../application/ports/in/login.port.js';
import type { CreateSession, Logout, RefreshSession, SessionResult } from '../../../application/ports/in/session.port.js';
export const LOGIN_PORT = Symbol('LOGIN_PORT');
export const REFRESH_SESSION_PORT = Symbol('REFRESH_SESSION_PORT');
export const LOGOUT_PORT = Symbol('LOGOUT_PORT');
const loginSchema = z.object(stryMutAct_9fa48("14") ? {} : (stryCov_9fa48("14"), {
  email: z.string().email(),
  password: stryMutAct_9fa48("15") ? z.string().max(1) : (stryCov_9fa48("15"), z.string().min(1))
}));
const refreshSchema = z.object(stryMutAct_9fa48("16") ? {} : (stryCov_9fa48("16"), {
  refreshToken: stryMutAct_9fa48("17") ? z.string().max(1) : (stryCov_9fa48("17"), z.string().min(1))
}));
@Controller('api/admin/auth')
export class AuthController {
  constructor(@Inject(LOGIN_PORT)
  private readonly loginUseCase: CreateSession, @Inject(REFRESH_SESSION_PORT)
  private readonly refreshSession: RefreshSession, @Inject(LOGOUT_PORT)
  private readonly logoutSession: Logout) {}
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body()
  body: unknown): Promise<SessionResult> {
    if (stryMutAct_9fa48("18")) {
      {}
    } else {
      stryCov_9fa48("18");
      const parsed = loginSchema.safeParse(body);
      if (stryMutAct_9fa48("21") ? false : stryMutAct_9fa48("20") ? true : stryMutAct_9fa48("19") ? parsed.success : (stryCov_9fa48("19", "20", "21"), !parsed.success)) {
        if (stryMutAct_9fa48("22")) {
          {}
        } else {
          stryCov_9fa48("22");
          throw new BadRequestException(stryMutAct_9fa48("23") ? {} : (stryCov_9fa48("23"), {
            error: stryMutAct_9fa48("24") ? {} : (stryCov_9fa48("24"), {
              code: stryMutAct_9fa48("25") ? "" : (stryCov_9fa48("25"), 'invalid_request'),
              message: stryMutAct_9fa48("26") ? "" : (stryCov_9fa48("26"), 'Email and password are required')
            })
          }));
        }
      }
      const command: LoginCommand = parsed.data;
      try {
        if (stryMutAct_9fa48("27")) {
          {}
        } else {
          stryCov_9fa48("27");
          return await this.loginUseCase.execute(command);
        }
      } catch (error) {
        if (stryMutAct_9fa48("28")) {
          {}
        } else {
          stryCov_9fa48("28");
          if (stryMutAct_9fa48("30") ? false : stryMutAct_9fa48("29") ? true : (stryCov_9fa48("29", "30"), error instanceof AuthenticationFailedError)) {
            if (stryMutAct_9fa48("31")) {
              {}
            } else {
              stryCov_9fa48("31");
              throw new UnauthorizedException(stryMutAct_9fa48("32") ? {} : (stryCov_9fa48("32"), {
                error: stryMutAct_9fa48("33") ? {} : (stryCov_9fa48("33"), {
                  code: stryMutAct_9fa48("34") ? "" : (stryCov_9fa48("34"), 'authentication_failed'),
                  message: stryMutAct_9fa48("35") ? "" : (stryCov_9fa48("35"), 'Invalid email or password')
                })
              }));
            }
          }
          throw error;
        }
      }
    }
  }
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body()
  body: unknown): Promise<SessionResult> {
    if (stryMutAct_9fa48("36")) {
      {}
    } else {
      stryCov_9fa48("36");
      const parsed = refreshSchema.safeParse(body);
      if (stryMutAct_9fa48("39") ? false : stryMutAct_9fa48("38") ? true : stryMutAct_9fa48("37") ? parsed.success : (stryCov_9fa48("37", "38", "39"), !parsed.success)) {
        if (stryMutAct_9fa48("40")) {
          {}
        } else {
          stryCov_9fa48("40");
          throw new BadRequestException(stryMutAct_9fa48("41") ? {} : (stryCov_9fa48("41"), {
            error: stryMutAct_9fa48("42") ? {} : (stryCov_9fa48("42"), {
              code: stryMutAct_9fa48("43") ? "" : (stryCov_9fa48("43"), 'invalid_request'),
              message: stryMutAct_9fa48("44") ? "" : (stryCov_9fa48("44"), 'Refresh token is required')
            })
          }));
        }
      }
      try {
        if (stryMutAct_9fa48("45")) {
          {}
        } else {
          stryCov_9fa48("45");
          return await this.refreshSession.execute(parsed.data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("46")) {
          {}
        } else {
          stryCov_9fa48("46");
          if (stryMutAct_9fa48("48") ? false : stryMutAct_9fa48("47") ? true : (stryCov_9fa48("47", "48"), error instanceof AuthenticationFailedError)) {
            if (stryMutAct_9fa48("49")) {
              {}
            } else {
              stryCov_9fa48("49");
              throw new UnauthorizedException(stryMutAct_9fa48("50") ? {} : (stryCov_9fa48("50"), {
                error: stryMutAct_9fa48("51") ? {} : (stryCov_9fa48("51"), {
                  code: stryMutAct_9fa48("52") ? "" : (stryCov_9fa48("52"), 'authentication_failed'),
                  message: stryMutAct_9fa48("53") ? "" : (stryCov_9fa48("53"), 'Session is invalid')
                })
              }));
            }
          }
          throw error;
        }
      }
    }
  }
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Body()
  body: unknown): Promise<void> {
    if (stryMutAct_9fa48("54")) {
      {}
    } else {
      stryCov_9fa48("54");
      const parsed = refreshSchema.safeParse(body);
      if (stryMutAct_9fa48("57") ? false : stryMutAct_9fa48("56") ? true : stryMutAct_9fa48("55") ? parsed.success : (stryCov_9fa48("55", "56", "57"), !parsed.success)) {
        if (stryMutAct_9fa48("58")) {
          {}
        } else {
          stryCov_9fa48("58");
          throw new BadRequestException(stryMutAct_9fa48("59") ? {} : (stryCov_9fa48("59"), {
            error: stryMutAct_9fa48("60") ? {} : (stryCov_9fa48("60"), {
              code: stryMutAct_9fa48("61") ? "" : (stryCov_9fa48("61"), 'invalid_request'),
              message: stryMutAct_9fa48("62") ? "" : (stryCov_9fa48("62"), 'Refresh token is required')
            })
          }));
        }
      }
      await this.logoutSession.execute(parsed.data);
    }
  }
}