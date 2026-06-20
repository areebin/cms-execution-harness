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
import { ConflictException, Controller, ForbiddenException, Headers, HttpCode, HttpStatus, Inject, Ip, NotFoundException, Param, Post, UnauthorizedException } from '@nestjs/common';
import type { PublishContent, PublishContentResult } from '../../../application/ports/in/publish-content.port.js';
import { ContentNotFoundError, PublishActorInactiveError, PublishActorNotFoundError, PublishContentForbiddenError, PublishContentRevisionConflictError } from '../../../application/use-cases/publish-content.use-case.js';
import { InvalidContentTransitionError, PublishRequirementsError } from '../../../domain/content.js';
import { AccessTokenVerificationError, type AccessTokenVerifier } from '../../../../../shared/auth/access-token-verifier.port.js';
export const PUBLISH_CONTENT_PORT = Symbol('PUBLISH_CONTENT_PORT');
export const PUBLISH_ACCESS_TOKEN_VERIFIER = Symbol('PUBLISH_ACCESS_TOKEN_VERIFIER');
@Controller('api/admin/content')
export class PublishContentController {
  constructor(@Inject(PUBLISH_CONTENT_PORT)
  private readonly publishContent: PublishContent, @Inject(PUBLISH_ACCESS_TOKEN_VERIFIER)
  private readonly tokenVerifier: AccessTokenVerifier) {}
  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  async publish(@Param('id')
  contentId: string, @Headers('authorization')
  authorization: string | undefined, @Ip()
  actorIp: string): Promise<PublishContentResult> {
    if (stryMutAct_9fa48("347")) {
      {}
    } else {
      stryCov_9fa48("347");
      const actor = await this.authenticate(authorization);
      try {
        if (stryMutAct_9fa48("348")) {
          {}
        } else {
          stryCov_9fa48("348");
          return await this.publishContent.execute(stryMutAct_9fa48("349") ? {} : (stryCov_9fa48("349"), {
            actorId: actor.userId,
            actorIp,
            contentId
          }));
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("350")) {
          {}
        } else {
          stryCov_9fa48("350");
          if (stryMutAct_9fa48("353") ? error instanceof PublishActorNotFoundError && error instanceof PublishActorInactiveError : stryMutAct_9fa48("352") ? false : stryMutAct_9fa48("351") ? true : (stryCov_9fa48("351", "352", "353"), error instanceof PublishActorNotFoundError || error instanceof PublishActorInactiveError)) {
            if (stryMutAct_9fa48("354")) {
              {}
            } else {
              stryCov_9fa48("354");
              throw unauthorized();
            }
          }
          if (stryMutAct_9fa48("356") ? false : stryMutAct_9fa48("355") ? true : (stryCov_9fa48("355", "356"), error instanceof ContentNotFoundError)) {
            if (stryMutAct_9fa48("357")) {
              {}
            } else {
              stryCov_9fa48("357");
              throw new NotFoundException(stryMutAct_9fa48("358") ? {} : (stryCov_9fa48("358"), {
                error: stryMutAct_9fa48("359") ? {} : (stryCov_9fa48("359"), {
                  code: stryMutAct_9fa48("360") ? "" : (stryCov_9fa48("360"), 'content_not_found'),
                  message: stryMutAct_9fa48("361") ? "" : (stryCov_9fa48("361"), 'Content was not found')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("363") ? false : stryMutAct_9fa48("362") ? true : (stryCov_9fa48("362", "363"), error instanceof PublishContentForbiddenError)) {
            if (stryMutAct_9fa48("364")) {
              {}
            } else {
              stryCov_9fa48("364");
              throw new ForbiddenException(stryMutAct_9fa48("365") ? {} : (stryCov_9fa48("365"), {
                error: stryMutAct_9fa48("366") ? {} : (stryCov_9fa48("366"), {
                  code: stryMutAct_9fa48("367") ? "" : (stryCov_9fa48("367"), 'forbidden'),
                  message: stryMutAct_9fa48("368") ? "" : (stryCov_9fa48("368"), 'Not authorized to publish content')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("370") ? false : stryMutAct_9fa48("369") ? true : (stryCov_9fa48("369", "370"), error instanceof PublishContentRevisionConflictError)) {
            if (stryMutAct_9fa48("371")) {
              {}
            } else {
              stryCov_9fa48("371");
              throw new ConflictException(stryMutAct_9fa48("372") ? {} : (stryCov_9fa48("372"), {
                error: stryMutAct_9fa48("373") ? {} : (stryCov_9fa48("373"), {
                  code: stryMutAct_9fa48("374") ? "" : (stryCov_9fa48("374"), 'revision_conflict'),
                  message: stryMutAct_9fa48("375") ? "" : (stryCov_9fa48("375"), 'Content changed during publication')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("377") ? false : stryMutAct_9fa48("376") ? true : (stryCov_9fa48("376", "377"), error instanceof PublishRequirementsError)) {
            if (stryMutAct_9fa48("378")) {
              {}
            } else {
              stryCov_9fa48("378");
              throw new ConflictException(stryMutAct_9fa48("379") ? {} : (stryCov_9fa48("379"), {
                error: stryMutAct_9fa48("380") ? {} : (stryCov_9fa48("380"), {
                  code: stryMutAct_9fa48("381") ? "" : (stryCov_9fa48("381"), 'publish_requirements_missing'),
                  message: stryMutAct_9fa48("382") ? "" : (stryCov_9fa48("382"), 'Content is not ready to publish'),
                  details: stryMutAct_9fa48("383") ? {} : (stryCov_9fa48("383"), {
                    missing: error.missingRequirements
                  })
                })
              }));
            }
          }
          if (stryMutAct_9fa48("385") ? false : stryMutAct_9fa48("384") ? true : (stryCov_9fa48("384", "385"), error instanceof InvalidContentTransitionError)) {
            if (stryMutAct_9fa48("386")) {
              {}
            } else {
              stryCov_9fa48("386");
              throw new ConflictException(stryMutAct_9fa48("387") ? {} : (stryCov_9fa48("387"), {
                error: stryMutAct_9fa48("388") ? {} : (stryCov_9fa48("388"), {
                  code: stryMutAct_9fa48("389") ? "" : (stryCov_9fa48("389"), 'content_not_publishable'),
                  message: stryMutAct_9fa48("390") ? "" : (stryCov_9fa48("390"), 'Content cannot be published')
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
    if (stryMutAct_9fa48("391")) {
      {}
    } else {
      stryCov_9fa48("391");
      const match = (stryMutAct_9fa48("397") ? /^Bearer\s+(\s+)$/iu : stryMutAct_9fa48("396") ? /^Bearer\s+(\S)$/iu : stryMutAct_9fa48("395") ? /^Bearer\S+(\S+)$/iu : stryMutAct_9fa48("394") ? /^Bearer\s(\S+)$/iu : stryMutAct_9fa48("393") ? /^Bearer\s+(\S+)/iu : stryMutAct_9fa48("392") ? /Bearer\s+(\S+)$/iu : (stryCov_9fa48("392", "393", "394", "395", "396", "397"), /^Bearer\s+(\S+)$/iu)).exec(stryMutAct_9fa48("398") ? authorization && '' : (stryCov_9fa48("398"), authorization ?? (stryMutAct_9fa48("399") ? "Stryker was here!" : (stryCov_9fa48("399"), ''))));
      if (stryMutAct_9fa48("402") ? false : stryMutAct_9fa48("401") ? true : stryMutAct_9fa48("400") ? match?.[1] : (stryCov_9fa48("400", "401", "402"), !(stryMutAct_9fa48("403") ? match[1] : (stryCov_9fa48("403"), match?.[1])))) throw unauthorized();
      try {
        if (stryMutAct_9fa48("404")) {
          {}
        } else {
          stryCov_9fa48("404");
          return await this.tokenVerifier.verifyAccessToken(match[1]);
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("405")) {
          {}
        } else {
          stryCov_9fa48("405");
          if (stryMutAct_9fa48("407") ? false : stryMutAct_9fa48("406") ? true : (stryCov_9fa48("406", "407"), error instanceof AccessTokenVerificationError)) throw unauthorized();
          throw error;
        }
      }
    }
  }
}
function unauthorized(): UnauthorizedException {
  if (stryMutAct_9fa48("408")) {
    {}
  } else {
    stryCov_9fa48("408");
    return new UnauthorizedException(stryMutAct_9fa48("409") ? {} : (stryCov_9fa48("409"), {
      error: stryMutAct_9fa48("410") ? {} : (stryCov_9fa48("410"), {
        code: stryMutAct_9fa48("411") ? "" : (stryCov_9fa48("411"), 'authentication_failed'),
        message: stryMutAct_9fa48("412") ? "" : (stryCov_9fa48("412"), 'Access token is invalid')
      })
    }));
  }
}