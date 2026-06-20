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
import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Headers, HttpCode, HttpStatus, Inject, Ip, NotFoundException, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { z } from 'zod';
import type { CreateDraft, CreateDraftResult } from '../../../application/ports/in/create-draft.port.js';
import type { UpdateDraft, UpdateDraftResult } from '../../../application/ports/in/update-draft.port.js';
import { CreateDraftActorInactiveError, CreateDraftActorNotFoundError, CreateDraftForbiddenError, CreateDraftSlugConflictError } from '../../../application/use-cases/create-draft.use-case.js';
import { UpdateDraftActorInactiveError, UpdateDraftActorNotFoundError, UpdateDraftForbiddenError, UpdateDraftNotFoundError, UpdateDraftRevisionConflictError, UpdateDraftSlugConflictError } from '../../../application/use-cases/update-draft.use-case.js';
import { ContentNotEditableError } from '../../../domain/content.js';
import { ContentType } from '../../../domain/content-types.js';
import { AccessTokenVerificationError, type AccessTokenVerifier } from '../../../../../shared/auth/access-token-verifier.port.js';
export const CREATE_DRAFT_PORT = Symbol('CREATE_DRAFT_PORT');
export const UPDATE_DRAFT_PORT = Symbol('UPDATE_DRAFT_PORT');
export const ACCESS_TOKEN_VERIFIER = Symbol('ACCESS_TOKEN_VERIFIER');
const createDraftSchema = z.object(stryMutAct_9fa48("210") ? {} : (stryCov_9fa48("210"), {
  type: z.enum(stryMutAct_9fa48("211") ? [] : (stryCov_9fa48("211"), [ContentType.Article, ContentType.Page])),
  title: stryMutAct_9fa48("214") ? z.string().min(1).max(300) : stryMutAct_9fa48("213") ? z.string().trim().max(1).max(300) : stryMutAct_9fa48("212") ? z.string().trim().min(1).min(300) : (stryCov_9fa48("212", "213", "214"), z.string().trim().min(1).max(300)),
  slug: z.string().regex(stryMutAct_9fa48("221") ? /^[a-z0-9]+(?:-[^a-z0-9]+)*$/u : stryMutAct_9fa48("220") ? /^[a-z0-9]+(?:-[a-z0-9])*$/u : stryMutAct_9fa48("219") ? /^[a-z0-9]+(?:-[a-z0-9]+)$/u : stryMutAct_9fa48("218") ? /^[^a-z0-9]+(?:-[a-z0-9]+)*$/u : stryMutAct_9fa48("217") ? /^[a-z0-9](?:-[a-z0-9]+)*$/u : stryMutAct_9fa48("216") ? /^[a-z0-9]+(?:-[a-z0-9]+)*/u : stryMutAct_9fa48("215") ? /[a-z0-9]+(?:-[a-z0-9]+)*$/u : (stryCov_9fa48("215", "216", "217", "218", "219", "220", "221"), /^[a-z0-9]+(?:-[a-z0-9]+)*$/u)).optional()
}));
const updateDraftSchema = z.object(stryMutAct_9fa48("222") ? {} : (stryCov_9fa48("222"), {
  revision: z.number().int().positive(),
  title: stryMutAct_9fa48("225") ? z.string().min(1).max(300) : stryMutAct_9fa48("224") ? z.string().trim().max(1).max(300) : stryMutAct_9fa48("223") ? z.string().trim().min(1).min(300) : (stryCov_9fa48("223", "224", "225"), z.string().trim().min(1).max(300)),
  slug: z.string().regex(stryMutAct_9fa48("232") ? /^[a-z0-9]+(?:-[^a-z0-9]+)*$/u : stryMutAct_9fa48("231") ? /^[a-z0-9]+(?:-[a-z0-9])*$/u : stryMutAct_9fa48("230") ? /^[a-z0-9]+(?:-[a-z0-9]+)$/u : stryMutAct_9fa48("229") ? /^[^a-z0-9]+(?:-[a-z0-9]+)*$/u : stryMutAct_9fa48("228") ? /^[a-z0-9](?:-[a-z0-9]+)*$/u : stryMutAct_9fa48("227") ? /^[a-z0-9]+(?:-[a-z0-9]+)*/u : stryMutAct_9fa48("226") ? /[a-z0-9]+(?:-[a-z0-9]+)*$/u : (stryCov_9fa48("226", "227", "228", "229", "230", "231", "232"), /^[a-z0-9]+(?:-[a-z0-9]+)*$/u)),
  body: stryMutAct_9fa48("233") ? z.string().min(1_000_000) : (stryCov_9fa48("233"), z.string().max(1_000_000))
}));
@Controller('api/admin/content')
export class ContentController {
  constructor(@Inject(CREATE_DRAFT_PORT)
  private readonly createDraftUseCase: CreateDraft, @Inject(UPDATE_DRAFT_PORT)
  private readonly updateDraftUseCase: UpdateDraft, @Inject(ACCESS_TOKEN_VERIFIER)
  private readonly tokenVerifier: AccessTokenVerifier) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createDraft(@Headers('authorization')
  authorization: string | undefined, @Ip()
  actorIp: string, @Body()
  body: unknown): Promise<CreateDraftResult> {
    if (stryMutAct_9fa48("234")) {
      {}
    } else {
      stryCov_9fa48("234");
      const actor = await this.authenticate(authorization);
      const parsed = createDraftSchema.safeParse(body);
      if (stryMutAct_9fa48("237") ? false : stryMutAct_9fa48("236") ? true : stryMutAct_9fa48("235") ? parsed.success : (stryCov_9fa48("235", "236", "237"), !parsed.success)) {
        if (stryMutAct_9fa48("238")) {
          {}
        } else {
          stryCov_9fa48("238");
          throw new BadRequestException(stryMutAct_9fa48("239") ? {} : (stryCov_9fa48("239"), {
            error: stryMutAct_9fa48("240") ? {} : (stryCov_9fa48("240"), {
              code: stryMutAct_9fa48("241") ? "" : (stryCov_9fa48("241"), 'invalid_request'),
              message: stryMutAct_9fa48("242") ? "" : (stryCov_9fa48("242"), 'Content type and title are required')
            })
          }));
        }
      }
      try {
        if (stryMutAct_9fa48("243")) {
          {}
        } else {
          stryCov_9fa48("243");
          return await this.createDraftUseCase.execute(stryMutAct_9fa48("244") ? {} : (stryCov_9fa48("244"), {
            actorId: actor.userId,
            actorIp,
            type: parsed.data.type,
            title: parsed.data.title,
            ...((stryMutAct_9fa48("247") ? parsed.data.slug !== undefined : stryMutAct_9fa48("246") ? false : stryMutAct_9fa48("245") ? true : (stryCov_9fa48("245", "246", "247"), parsed.data.slug === undefined)) ? {} : stryMutAct_9fa48("248") ? {} : (stryCov_9fa48("248"), {
              slug: parsed.data.slug
            }))
          }));
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("249")) {
          {}
        } else {
          stryCov_9fa48("249");
          if (stryMutAct_9fa48("252") ? error instanceof CreateDraftActorNotFoundError && error instanceof CreateDraftActorInactiveError : stryMutAct_9fa48("251") ? false : stryMutAct_9fa48("250") ? true : (stryCov_9fa48("250", "251", "252"), error instanceof CreateDraftActorNotFoundError || error instanceof CreateDraftActorInactiveError)) {
            if (stryMutAct_9fa48("253")) {
              {}
            } else {
              stryCov_9fa48("253");
              throw unauthorized();
            }
          }
          if (stryMutAct_9fa48("255") ? false : stryMutAct_9fa48("254") ? true : (stryCov_9fa48("254", "255"), error instanceof CreateDraftForbiddenError)) {
            if (stryMutAct_9fa48("256")) {
              {}
            } else {
              stryCov_9fa48("256");
              throw new ForbiddenException(stryMutAct_9fa48("257") ? {} : (stryCov_9fa48("257"), {
                error: stryMutAct_9fa48("258") ? {} : (stryCov_9fa48("258"), {
                  code: stryMutAct_9fa48("259") ? "" : (stryCov_9fa48("259"), 'forbidden'),
                  message: stryMutAct_9fa48("260") ? "" : (stryCov_9fa48("260"), 'Not authorized to create content')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("262") ? false : stryMutAct_9fa48("261") ? true : (stryCov_9fa48("261", "262"), error instanceof CreateDraftSlugConflictError)) {
            if (stryMutAct_9fa48("263")) {
              {}
            } else {
              stryCov_9fa48("263");
              throw new ConflictException(stryMutAct_9fa48("264") ? {} : (stryCov_9fa48("264"), {
                error: stryMutAct_9fa48("265") ? {} : (stryCov_9fa48("265"), {
                  code: stryMutAct_9fa48("266") ? "" : (stryCov_9fa48("266"), 'slug_conflict'),
                  message: stryMutAct_9fa48("267") ? "" : (stryCov_9fa48("267"), 'Content slug already exists')
                })
              }));
            }
          }
          throw error;
        }
      }
    }
  }
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updateDraft(@Param('id')
  contentId: string, @Headers('authorization')
  authorization: string | undefined, @Ip()
  actorIp: string, @Body()
  body: unknown): Promise<UpdateDraftResult> {
    if (stryMutAct_9fa48("268")) {
      {}
    } else {
      stryCov_9fa48("268");
      const actor = await this.authenticate(authorization);
      const parsed = updateDraftSchema.safeParse(body);
      if (stryMutAct_9fa48("271") ? contentId.trim().length === 0 && !parsed.success : stryMutAct_9fa48("270") ? false : stryMutAct_9fa48("269") ? true : (stryCov_9fa48("269", "270", "271"), (stryMutAct_9fa48("273") ? contentId.trim().length !== 0 : stryMutAct_9fa48("272") ? false : (stryCov_9fa48("272", "273"), (stryMutAct_9fa48("274") ? contentId.length : (stryCov_9fa48("274"), contentId.trim().length)) === 0)) || (stryMutAct_9fa48("275") ? parsed.success : (stryCov_9fa48("275"), !parsed.success)))) {
        if (stryMutAct_9fa48("276")) {
          {}
        } else {
          stryCov_9fa48("276");
          throw new BadRequestException(stryMutAct_9fa48("277") ? {} : (stryCov_9fa48("277"), {
            error: stryMutAct_9fa48("278") ? {} : (stryCov_9fa48("278"), {
              code: stryMutAct_9fa48("279") ? "" : (stryCov_9fa48("279"), 'invalid_request'),
              message: stryMutAct_9fa48("280") ? "" : (stryCov_9fa48("280"), 'A valid draft revision is required')
            })
          }));
        }
      }
      try {
        if (stryMutAct_9fa48("281")) {
          {}
        } else {
          stryCov_9fa48("281");
          return await this.updateDraftUseCase.execute(stryMutAct_9fa48("282") ? {} : (stryCov_9fa48("282"), {
            actorId: actor.userId,
            actorIp,
            contentId,
            ...parsed.data
          }));
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("283")) {
          {}
        } else {
          stryCov_9fa48("283");
          if (stryMutAct_9fa48("286") ? error instanceof UpdateDraftActorNotFoundError && error instanceof UpdateDraftActorInactiveError : stryMutAct_9fa48("285") ? false : stryMutAct_9fa48("284") ? true : (stryCov_9fa48("284", "285", "286"), error instanceof UpdateDraftActorNotFoundError || error instanceof UpdateDraftActorInactiveError)) {
            if (stryMutAct_9fa48("287")) {
              {}
            } else {
              stryCov_9fa48("287");
              throw unauthorized();
            }
          }
          if (stryMutAct_9fa48("289") ? false : stryMutAct_9fa48("288") ? true : (stryCov_9fa48("288", "289"), error instanceof UpdateDraftNotFoundError)) {
            if (stryMutAct_9fa48("290")) {
              {}
            } else {
              stryCov_9fa48("290");
              throw new NotFoundException(stryMutAct_9fa48("291") ? {} : (stryCov_9fa48("291"), {
                error: stryMutAct_9fa48("292") ? {} : (stryCov_9fa48("292"), {
                  code: stryMutAct_9fa48("293") ? "" : (stryCov_9fa48("293"), 'content_not_found'),
                  message: stryMutAct_9fa48("294") ? "" : (stryCov_9fa48("294"), 'Content draft was not found')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("296") ? false : stryMutAct_9fa48("295") ? true : (stryCov_9fa48("295", "296"), error instanceof UpdateDraftForbiddenError)) {
            if (stryMutAct_9fa48("297")) {
              {}
            } else {
              stryCov_9fa48("297");
              throw new ForbiddenException(stryMutAct_9fa48("298") ? {} : (stryCov_9fa48("298"), {
                error: stryMutAct_9fa48("299") ? {} : (stryCov_9fa48("299"), {
                  code: stryMutAct_9fa48("300") ? "" : (stryCov_9fa48("300"), 'forbidden'),
                  message: stryMutAct_9fa48("301") ? "" : (stryCov_9fa48("301"), 'Not authorized to edit this content')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("303") ? false : stryMutAct_9fa48("302") ? true : (stryCov_9fa48("302", "303"), error instanceof UpdateDraftRevisionConflictError)) {
            if (stryMutAct_9fa48("304")) {
              {}
            } else {
              stryCov_9fa48("304");
              throw new ConflictException(stryMutAct_9fa48("305") ? {} : (stryCov_9fa48("305"), {
                error: stryMutAct_9fa48("306") ? {} : (stryCov_9fa48("306"), {
                  code: stryMutAct_9fa48("307") ? "" : (stryCov_9fa48("307"), 'revision_conflict'),
                  message: stryMutAct_9fa48("308") ? "" : (stryCov_9fa48("308"), 'Content has changed since this edit')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("310") ? false : stryMutAct_9fa48("309") ? true : (stryCov_9fa48("309", "310"), error instanceof UpdateDraftSlugConflictError)) {
            if (stryMutAct_9fa48("311")) {
              {}
            } else {
              stryCov_9fa48("311");
              throw new ConflictException(stryMutAct_9fa48("312") ? {} : (stryCov_9fa48("312"), {
                error: stryMutAct_9fa48("313") ? {} : (stryCov_9fa48("313"), {
                  code: stryMutAct_9fa48("314") ? "" : (stryCov_9fa48("314"), 'slug_conflict'),
                  message: stryMutAct_9fa48("315") ? "" : (stryCov_9fa48("315"), 'Content slug already exists')
                })
              }));
            }
          }
          if (stryMutAct_9fa48("317") ? false : stryMutAct_9fa48("316") ? true : (stryCov_9fa48("316", "317"), error instanceof ContentNotEditableError)) {
            if (stryMutAct_9fa48("318")) {
              {}
            } else {
              stryCov_9fa48("318");
              throw new ConflictException(stryMutAct_9fa48("319") ? {} : (stryCov_9fa48("319"), {
                error: stryMutAct_9fa48("320") ? {} : (stryCov_9fa48("320"), {
                  code: stryMutAct_9fa48("321") ? "" : (stryCov_9fa48("321"), 'content_not_editable'),
                  message: stryMutAct_9fa48("322") ? "" : (stryCov_9fa48("322"), 'Only drafts can be edited')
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
    if (stryMutAct_9fa48("323")) {
      {}
    } else {
      stryCov_9fa48("323");
      const match = (stryMutAct_9fa48("329") ? /^Bearer\s+(\s+)$/iu : stryMutAct_9fa48("328") ? /^Bearer\s+(\S)$/iu : stryMutAct_9fa48("327") ? /^Bearer\S+(\S+)$/iu : stryMutAct_9fa48("326") ? /^Bearer\s(\S+)$/iu : stryMutAct_9fa48("325") ? /^Bearer\s+(\S+)/iu : stryMutAct_9fa48("324") ? /Bearer\s+(\S+)$/iu : (stryCov_9fa48("324", "325", "326", "327", "328", "329"), /^Bearer\s+(\S+)$/iu)).exec(stryMutAct_9fa48("330") ? authorization && '' : (stryCov_9fa48("330"), authorization ?? (stryMutAct_9fa48("331") ? "Stryker was here!" : (stryCov_9fa48("331"), ''))));
      if (stryMutAct_9fa48("334") ? false : stryMutAct_9fa48("333") ? true : stryMutAct_9fa48("332") ? match?.[1] : (stryCov_9fa48("332", "333", "334"), !(stryMutAct_9fa48("335") ? match[1] : (stryCov_9fa48("335"), match?.[1])))) {
        if (stryMutAct_9fa48("336")) {
          {}
        } else {
          stryCov_9fa48("336");
          throw unauthorized();
        }
      }
      try {
        if (stryMutAct_9fa48("337")) {
          {}
        } else {
          stryCov_9fa48("337");
          return await this.tokenVerifier.verifyAccessToken(match[1]);
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("338")) {
          {}
        } else {
          stryCov_9fa48("338");
          if (stryMutAct_9fa48("340") ? false : stryMutAct_9fa48("339") ? true : (stryCov_9fa48("339", "340"), error instanceof AccessTokenVerificationError)) {
            if (stryMutAct_9fa48("341")) {
              {}
            } else {
              stryCov_9fa48("341");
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
  if (stryMutAct_9fa48("342")) {
    {}
  } else {
    stryCov_9fa48("342");
    return new UnauthorizedException(stryMutAct_9fa48("343") ? {} : (stryCov_9fa48("343"), {
      error: stryMutAct_9fa48("344") ? {} : (stryCov_9fa48("344"), {
        code: stryMutAct_9fa48("345") ? "" : (stryCov_9fa48("345"), 'authentication_failed'),
        message: stryMutAct_9fa48("346") ? "" : (stryCov_9fa48("346"), 'Access token is invalid')
      })
    }));
  }
}