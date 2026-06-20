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
import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Headers, HttpCode, HttpStatus, Inject, Ip, NotFoundException, Param, Post, UnauthorizedException } from '@nestjs/common';
import { z } from 'zod';
import type { SubmitContent, SubmitContentResult } from '../../../application/ports/in/submit-content.port.js';
import { SubmitContentActorInactiveError, SubmitContentActorNotFoundError, SubmitContentForbiddenError, SubmitContentNotFoundError, SubmitContentRevisionConflictError } from '../../../application/use-cases/submit-content.use-case.js';
import { InvalidContentTransitionError } from '../../../domain/content.js';
import { AccessTokenVerificationError, type AccessTokenVerifier } from '../../../../../shared/auth/access-token-verifier.port.js';
export const SUBMIT_CONTENT_PORT = Symbol('SUBMIT_CONTENT_PORT');
export const SUBMIT_ACCESS_TOKEN_VERIFIER = Symbol('SUBMIT_ACCESS_TOKEN_VERIFIER');
const submitSchema = z.object(stryMutAct_9fa48("413") ? {} : (stryCov_9fa48("413"), {
  revision: z.number().int().positive()
}));
@Controller('api/admin/content')
export class SubmitContentController {
  constructor(@Inject(SUBMIT_CONTENT_PORT)
  private readonly submitContent: SubmitContent, @Inject(SUBMIT_ACCESS_TOKEN_VERIFIER)
  private readonly tokenVerifier: AccessTokenVerifier) {}
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submit(@Param('id')
  contentId: string, @Headers('authorization')
  authorization: string | undefined, @Ip()
  actorIp: string, @Body()
  body: unknown): Promise<SubmitContentResult> {
    if (stryMutAct_9fa48("414")) {
      {}
    } else {
      stryCov_9fa48("414");
      const actor = await this.authenticate(authorization);
      const parsed = submitSchema.safeParse(body);
      if (stryMutAct_9fa48("417") ? contentId.trim().length === 0 && !parsed.success : stryMutAct_9fa48("416") ? false : stryMutAct_9fa48("415") ? true : (stryCov_9fa48("415", "416", "417"), (stryMutAct_9fa48("419") ? contentId.trim().length !== 0 : stryMutAct_9fa48("418") ? false : (stryCov_9fa48("418", "419"), (stryMutAct_9fa48("420") ? contentId.length : (stryCov_9fa48("420"), contentId.trim().length)) === 0)) || (stryMutAct_9fa48("421") ? parsed.success : (stryCov_9fa48("421"), !parsed.success)))) {
        if (stryMutAct_9fa48("422")) {
          {}
        } else {
          stryCov_9fa48("422");
          throw new BadRequestException(stryMutAct_9fa48("423") ? {} : (stryCov_9fa48("423"), {
            error: stryMutAct_9fa48("424") ? {} : (stryCov_9fa48("424"), {
              code: stryMutAct_9fa48("425") ? "" : (stryCov_9fa48("425"), 'invalid_request'),
              message: stryMutAct_9fa48("426") ? "" : (stryCov_9fa48("426"), 'A valid content revision is required')
            })
          }));
        }
      }
      try {
        if (stryMutAct_9fa48("427")) {
          {}
        } else {
          stryCov_9fa48("427");
          return await this.submitContent.execute(stryMutAct_9fa48("428") ? {} : (stryCov_9fa48("428"), {
            actorId: actor.userId,
            actorIp,
            contentId,
            revision: parsed.data.revision
          }));
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("429")) {
          {}
        } else {
          stryCov_9fa48("429");
          if (stryMutAct_9fa48("432") ? error instanceof SubmitContentActorNotFoundError && error instanceof SubmitContentActorInactiveError : stryMutAct_9fa48("431") ? false : stryMutAct_9fa48("430") ? true : (stryCov_9fa48("430", "431", "432"), error instanceof SubmitContentActorNotFoundError || error instanceof SubmitContentActorInactiveError)) {
            if (stryMutAct_9fa48("433")) {
              {}
            } else {
              stryCov_9fa48("433");
              throw unauthorized();
            }
          }
          if (stryMutAct_9fa48("435") ? false : stryMutAct_9fa48("434") ? true : (stryCov_9fa48("434", "435"), error instanceof SubmitContentNotFoundError)) {
            if (stryMutAct_9fa48("436")) {
              {}
            } else {
              stryCov_9fa48("436");
              throw new NotFoundException(stryMutAct_9fa48("437") ? {} : (stryCov_9fa48("437"), {
                error: stryMutAct_9fa48("438") ? {} : (stryCov_9fa48("438"), {
                  code: stryMutAct_9fa48("439") ? "" : (stryCov_9fa48("439"), 'content_not_found'),
                  message: stryMutAct_9fa48("440") ? "" : (stryCov_9fa48("440"), 'Content draft was not found')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("442") ? false : stryMutAct_9fa48("441") ? true : (stryCov_9fa48("441", "442"), error instanceof SubmitContentForbiddenError)) {
            if (stryMutAct_9fa48("443")) {
              {}
            } else {
              stryCov_9fa48("443");
              throw new ForbiddenException(stryMutAct_9fa48("444") ? {} : (stryCov_9fa48("444"), {
                error: stryMutAct_9fa48("445") ? {} : (stryCov_9fa48("445"), {
                  code: stryMutAct_9fa48("446") ? "" : (stryCov_9fa48("446"), 'forbidden'),
                  message: stryMutAct_9fa48("447") ? "" : (stryCov_9fa48("447"), 'Not authorized to submit this content')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("449") ? false : stryMutAct_9fa48("448") ? true : (stryCov_9fa48("448", "449"), error instanceof SubmitContentRevisionConflictError)) {
            if (stryMutAct_9fa48("450")) {
              {}
            } else {
              stryCov_9fa48("450");
              throw new ConflictException(stryMutAct_9fa48("451") ? {} : (stryCov_9fa48("451"), {
                error: stryMutAct_9fa48("452") ? {} : (stryCov_9fa48("452"), {
                  code: stryMutAct_9fa48("453") ? "" : (stryCov_9fa48("453"), 'revision_conflict'),
                  message: stryMutAct_9fa48("454") ? "" : (stryCov_9fa48("454"), 'Content has changed since this action')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("456") ? false : stryMutAct_9fa48("455") ? true : (stryCov_9fa48("455", "456"), error instanceof InvalidContentTransitionError)) {
            if (stryMutAct_9fa48("457")) {
              {}
            } else {
              stryCov_9fa48("457");
              throw new ConflictException(stryMutAct_9fa48("458") ? {} : (stryCov_9fa48("458"), {
                error: stryMutAct_9fa48("459") ? {} : (stryCov_9fa48("459"), {
                  code: stryMutAct_9fa48("460") ? "" : (stryCov_9fa48("460"), 'content_not_submittable'),
                  message: stryMutAct_9fa48("461") ? "" : (stryCov_9fa48("461"), 'Content cannot be submitted')
                })
              }));
            }
          }
          throw error;
        }
      }
    }
  }
  private async authenticate(authorization: string | undefined): Promise<{
    userId: string;
  }> {
    if (stryMutAct_9fa48("462")) {
      {}
    } else {
      stryCov_9fa48("462");
      const match = (stryMutAct_9fa48("468") ? /^Bearer\s+(\s+)$/iu : stryMutAct_9fa48("467") ? /^Bearer\s+(\S)$/iu : stryMutAct_9fa48("466") ? /^Bearer\S+(\S+)$/iu : stryMutAct_9fa48("465") ? /^Bearer\s(\S+)$/iu : stryMutAct_9fa48("464") ? /^Bearer\s+(\S+)/iu : stryMutAct_9fa48("463") ? /Bearer\s+(\S+)$/iu : (stryCov_9fa48("463", "464", "465", "466", "467", "468"), /^Bearer\s+(\S+)$/iu)).exec(stryMutAct_9fa48("469") ? authorization && '' : (stryCov_9fa48("469"), authorization ?? (stryMutAct_9fa48("470") ? "Stryker was here!" : (stryCov_9fa48("470"), ''))));
      if (stryMutAct_9fa48("473") ? false : stryMutAct_9fa48("472") ? true : stryMutAct_9fa48("471") ? match?.[1] : (stryCov_9fa48("471", "472", "473"), !(stryMutAct_9fa48("474") ? match[1] : (stryCov_9fa48("474"), match?.[1])))) {
        if (stryMutAct_9fa48("475")) {
          {}
        } else {
          stryCov_9fa48("475");
          throw unauthorized();
        }
      }
      try {
        if (stryMutAct_9fa48("476")) {
          {}
        } else {
          stryCov_9fa48("476");
          return await this.tokenVerifier.verifyAccessToken(match[1]);
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("477")) {
          {}
        } else {
          stryCov_9fa48("477");
          if (stryMutAct_9fa48("479") ? false : stryMutAct_9fa48("478") ? true : (stryCov_9fa48("478", "479"), error instanceof AccessTokenVerificationError)) {
            if (stryMutAct_9fa48("480")) {
              {}
            } else {
              stryCov_9fa48("480");
              throw unauthorized();
            }
          }
          throw error;
        }
      }
    }
  }
}
function unauthorized(): UnauthorizedException {
  if (stryMutAct_9fa48("481")) {
    {}
  } else {
    stryCov_9fa48("481");
    return new UnauthorizedException(stryMutAct_9fa48("482") ? {} : (stryCov_9fa48("482"), {
      error: stryMutAct_9fa48("483") ? {} : (stryCov_9fa48("483"), {
        code: stryMutAct_9fa48("484") ? "" : (stryCov_9fa48("484"), 'authentication_failed'),
        message: stryMutAct_9fa48("485") ? "" : (stryCov_9fa48("485"), 'Access token is invalid')
      })
    }));
  }
}