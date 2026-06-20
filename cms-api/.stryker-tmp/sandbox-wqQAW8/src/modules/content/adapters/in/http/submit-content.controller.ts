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
const submitSchema = z.object(stryMutAct_9fa48("347") ? {} : (stryCov_9fa48("347"), {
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
    if (stryMutAct_9fa48("348")) {
      {}
    } else {
      stryCov_9fa48("348");
      const actor = await this.authenticate(authorization);
      const parsed = submitSchema.safeParse(body);
      if (stryMutAct_9fa48("351") ? contentId.trim().length === 0 && !parsed.success : stryMutAct_9fa48("350") ? false : stryMutAct_9fa48("349") ? true : (stryCov_9fa48("349", "350", "351"), (stryMutAct_9fa48("353") ? contentId.trim().length !== 0 : stryMutAct_9fa48("352") ? false : (stryCov_9fa48("352", "353"), (stryMutAct_9fa48("354") ? contentId.length : (stryCov_9fa48("354"), contentId.trim().length)) === 0)) || (stryMutAct_9fa48("355") ? parsed.success : (stryCov_9fa48("355"), !parsed.success)))) {
        if (stryMutAct_9fa48("356")) {
          {}
        } else {
          stryCov_9fa48("356");
          throw new BadRequestException(stryMutAct_9fa48("357") ? {} : (stryCov_9fa48("357"), {
            error: stryMutAct_9fa48("358") ? {} : (stryCov_9fa48("358"), {
              code: stryMutAct_9fa48("359") ? "" : (stryCov_9fa48("359"), 'invalid_request'),
              message: stryMutAct_9fa48("360") ? "" : (stryCov_9fa48("360"), 'A valid content revision is required')
            })
          }));
        }
      }
      try {
        if (stryMutAct_9fa48("361")) {
          {}
        } else {
          stryCov_9fa48("361");
          return await this.submitContent.execute(stryMutAct_9fa48("362") ? {} : (stryCov_9fa48("362"), {
            actorId: actor.userId,
            actorIp,
            contentId,
            revision: parsed.data.revision
          }));
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("363")) {
          {}
        } else {
          stryCov_9fa48("363");
          if (stryMutAct_9fa48("366") ? error instanceof SubmitContentActorNotFoundError && error instanceof SubmitContentActorInactiveError : stryMutAct_9fa48("365") ? false : stryMutAct_9fa48("364") ? true : (stryCov_9fa48("364", "365", "366"), error instanceof SubmitContentActorNotFoundError || error instanceof SubmitContentActorInactiveError)) {
            if (stryMutAct_9fa48("367")) {
              {}
            } else {
              stryCov_9fa48("367");
              throw unauthorized();
            }
          }
          if (stryMutAct_9fa48("369") ? false : stryMutAct_9fa48("368") ? true : (stryCov_9fa48("368", "369"), error instanceof SubmitContentNotFoundError)) {
            if (stryMutAct_9fa48("370")) {
              {}
            } else {
              stryCov_9fa48("370");
              throw new NotFoundException(stryMutAct_9fa48("371") ? {} : (stryCov_9fa48("371"), {
                error: stryMutAct_9fa48("372") ? {} : (stryCov_9fa48("372"), {
                  code: stryMutAct_9fa48("373") ? "" : (stryCov_9fa48("373"), 'content_not_found'),
                  message: stryMutAct_9fa48("374") ? "" : (stryCov_9fa48("374"), 'Content draft was not found')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("376") ? false : stryMutAct_9fa48("375") ? true : (stryCov_9fa48("375", "376"), error instanceof SubmitContentForbiddenError)) {
            if (stryMutAct_9fa48("377")) {
              {}
            } else {
              stryCov_9fa48("377");
              throw new ForbiddenException(stryMutAct_9fa48("378") ? {} : (stryCov_9fa48("378"), {
                error: stryMutAct_9fa48("379") ? {} : (stryCov_9fa48("379"), {
                  code: stryMutAct_9fa48("380") ? "" : (stryCov_9fa48("380"), 'forbidden'),
                  message: stryMutAct_9fa48("381") ? "" : (stryCov_9fa48("381"), 'Not authorized to submit this content')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("383") ? false : stryMutAct_9fa48("382") ? true : (stryCov_9fa48("382", "383"), error instanceof SubmitContentRevisionConflictError)) {
            if (stryMutAct_9fa48("384")) {
              {}
            } else {
              stryCov_9fa48("384");
              throw new ConflictException(stryMutAct_9fa48("385") ? {} : (stryCov_9fa48("385"), {
                error: stryMutAct_9fa48("386") ? {} : (stryCov_9fa48("386"), {
                  code: stryMutAct_9fa48("387") ? "" : (stryCov_9fa48("387"), 'revision_conflict'),
                  message: stryMutAct_9fa48("388") ? "" : (stryCov_9fa48("388"), 'Content has changed since this action')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("390") ? false : stryMutAct_9fa48("389") ? true : (stryCov_9fa48("389", "390"), error instanceof InvalidContentTransitionError)) {
            if (stryMutAct_9fa48("391")) {
              {}
            } else {
              stryCov_9fa48("391");
              throw new ConflictException(stryMutAct_9fa48("392") ? {} : (stryCov_9fa48("392"), {
                error: stryMutAct_9fa48("393") ? {} : (stryCov_9fa48("393"), {
                  code: stryMutAct_9fa48("394") ? "" : (stryCov_9fa48("394"), 'content_not_submittable'),
                  message: stryMutAct_9fa48("395") ? "" : (stryCov_9fa48("395"), 'Content cannot be submitted')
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
    if (stryMutAct_9fa48("396")) {
      {}
    } else {
      stryCov_9fa48("396");
      const match = (stryMutAct_9fa48("402") ? /^Bearer\s+(\s+)$/iu : stryMutAct_9fa48("401") ? /^Bearer\s+(\S)$/iu : stryMutAct_9fa48("400") ? /^Bearer\S+(\S+)$/iu : stryMutAct_9fa48("399") ? /^Bearer\s(\S+)$/iu : stryMutAct_9fa48("398") ? /^Bearer\s+(\S+)/iu : stryMutAct_9fa48("397") ? /Bearer\s+(\S+)$/iu : (stryCov_9fa48("397", "398", "399", "400", "401", "402"), /^Bearer\s+(\S+)$/iu)).exec(stryMutAct_9fa48("403") ? authorization && '' : (stryCov_9fa48("403"), authorization ?? (stryMutAct_9fa48("404") ? "Stryker was here!" : (stryCov_9fa48("404"), ''))));
      if (stryMutAct_9fa48("407") ? false : stryMutAct_9fa48("406") ? true : stryMutAct_9fa48("405") ? match?.[1] : (stryCov_9fa48("405", "406", "407"), !(stryMutAct_9fa48("408") ? match[1] : (stryCov_9fa48("408"), match?.[1])))) {
        if (stryMutAct_9fa48("409")) {
          {}
        } else {
          stryCov_9fa48("409");
          throw unauthorized();
        }
      }
      try {
        if (stryMutAct_9fa48("410")) {
          {}
        } else {
          stryCov_9fa48("410");
          return await this.tokenVerifier.verifyAccessToken(match[1]);
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("411")) {
          {}
        } else {
          stryCov_9fa48("411");
          if (stryMutAct_9fa48("413") ? false : stryMutAct_9fa48("412") ? true : (stryCov_9fa48("412", "413"), error instanceof AccessTokenVerificationError)) {
            if (stryMutAct_9fa48("414")) {
              {}
            } else {
              stryCov_9fa48("414");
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
  if (stryMutAct_9fa48("415")) {
    {}
  } else {
    stryCov_9fa48("415");
    return new UnauthorizedException(stryMutAct_9fa48("416") ? {} : (stryCov_9fa48("416"), {
      error: stryMutAct_9fa48("417") ? {} : (stryCov_9fa48("417"), {
        code: stryMutAct_9fa48("418") ? "" : (stryCov_9fa48("418"), 'authentication_failed'),
        message: stryMutAct_9fa48("419") ? "" : (stryCov_9fa48("419"), 'Access token is invalid')
      })
    }));
  }
}