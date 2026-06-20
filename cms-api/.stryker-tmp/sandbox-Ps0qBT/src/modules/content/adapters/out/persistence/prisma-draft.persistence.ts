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
import { ContentType } from '../../../domain/content-types.js';
import type { DraftPersistence, PersistDraftInput } from '../../../application/ports/out/create-draft-dependencies.port.js';
import { CreateDraftSlugConflictError } from '../../../application/use-cases/create-draft.use-case.js';
type PersistedContentType = 'ARTICLE' | 'PAGE';
type ContentCreateQuery = {
  data: {
    id: string;
    type: PersistedContentType;
    title: string;
    slug: string;
    body: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    authorId: string;
    status: 'DRAFT';
  };
};
type ContentVersionCreateQuery = {
  data: {
    id: string;
    contentId: string;
    editorId: string;
    versionNumber: number;
    snapshot: {
      type: ContentType;
      title: string;
      slug: string;
      body: string | null;
      seo: {
        title: string;
        description: string;
      } | null;
      status: string;
    };
    createdAt: Date;
  };
};
type AuditEventCreateQuery = {
  data: {
    id: string;
    actorId: string;
    actorIp: string;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
    createdAt: Date;
  };
};
type PrismaDraftTransaction = {
  content: {
    create(query: ContentCreateQuery): Promise<unknown>;
  };
  contentVersion: {
    create(query: ContentVersionCreateQuery): Promise<unknown>;
  };
  auditEvent: {
    create(query: AuditEventCreateQuery): Promise<unknown>;
  };
};
export interface PrismaDraftDataSource {
  content: {
    findUnique(query: {
      where: {
        type_slug: {
          type: PersistedContentType;
          slug: string;
        };
      };
      select: {
        id: true;
      };
    }): Promise<{
      id: string;
    } | null>;
  };
  $transaction(work: (transaction: PrismaDraftTransaction) => Promise<void>): Promise<void>;
}
export class PrismaDraftPersistence implements DraftPersistence {
  constructor(private readonly dataSource: PrismaDraftDataSource) {}
  async slugExists(type: ContentType, slug: string): Promise<boolean> {
    if (stryMutAct_9fa48("486")) {
      {}
    } else {
      stryCov_9fa48("486");
      const record = await this.dataSource.content.findUnique(stryMutAct_9fa48("487") ? {} : (stryCov_9fa48("487"), {
        where: stryMutAct_9fa48("488") ? {} : (stryCov_9fa48("488"), {
          type_slug: stryMutAct_9fa48("489") ? {} : (stryCov_9fa48("489"), {
            type: toPersistedType(type),
            slug
          })
        }),
        select: stryMutAct_9fa48("490") ? {} : (stryCov_9fa48("490"), {
          id: stryMutAct_9fa48("491") ? false : (stryCov_9fa48("491"), true)
        })
      }));
      return stryMutAct_9fa48("494") ? record === null : stryMutAct_9fa48("493") ? false : stryMutAct_9fa48("492") ? true : (stryCov_9fa48("492", "493", "494"), record !== null);
    }
  }
  async persist(input: PersistDraftInput): Promise<void> {
    if (stryMutAct_9fa48("495")) {
      {}
    } else {
      stryCov_9fa48("495");
      try {
        if (stryMutAct_9fa48("496")) {
          {}
        } else {
          stryCov_9fa48("496");
          await this.dataSource.$transaction(async transaction => {
            if (stryMutAct_9fa48("497")) {
              {}
            } else {
              stryCov_9fa48("497");
              const snapshot = stryMutAct_9fa48("498") ? {} : (stryCov_9fa48("498"), {
                type: input.content.type,
                title: input.content.title,
                slug: input.content.slug.value,
                body: stryMutAct_9fa48("499") ? input.content.body?.value && null : (stryCov_9fa48("499"), (stryMutAct_9fa48("500") ? input.content.body.value : (stryCov_9fa48("500"), input.content.body?.value)) ?? null),
                seo: (stryMutAct_9fa48("503") ? input.content.seo !== null : stryMutAct_9fa48("502") ? false : stryMutAct_9fa48("501") ? true : (stryCov_9fa48("501", "502", "503"), input.content.seo === null)) ? null : stryMutAct_9fa48("504") ? {} : (stryCov_9fa48("504"), {
                  title: input.content.seo.title,
                  description: input.content.seo.description
                }),
                status: input.content.status
              });
              await transaction.content.create(stryMutAct_9fa48("505") ? {} : (stryCov_9fa48("505"), {
                data: stryMutAct_9fa48("506") ? {} : (stryCov_9fa48("506"), {
                  id: input.content.id,
                  type: toPersistedType(input.content.type),
                  title: input.content.title,
                  slug: input.content.slug.value,
                  body: stryMutAct_9fa48("507") ? input.content.body?.value && null : (stryCov_9fa48("507"), (stryMutAct_9fa48("508") ? input.content.body.value : (stryCov_9fa48("508"), input.content.body?.value)) ?? null),
                  seoTitle: stryMutAct_9fa48("509") ? input.content.seo?.title && null : (stryCov_9fa48("509"), (stryMutAct_9fa48("510") ? input.content.seo.title : (stryCov_9fa48("510"), input.content.seo?.title)) ?? null),
                  seoDescription: stryMutAct_9fa48("511") ? input.content.seo?.description && null : (stryCov_9fa48("511"), (stryMutAct_9fa48("512") ? input.content.seo.description : (stryCov_9fa48("512"), input.content.seo?.description)) ?? null),
                  authorId: input.content.authorId,
                  status: stryMutAct_9fa48("513") ? "" : (stryCov_9fa48("513"), 'DRAFT')
                })
              }));
              await transaction.contentVersion.create(stryMutAct_9fa48("514") ? {} : (stryCov_9fa48("514"), {
                data: stryMutAct_9fa48("515") ? {} : (stryCov_9fa48("515"), {
                  id: input.version.id,
                  contentId: input.content.id,
                  editorId: input.version.editorId,
                  versionNumber: 1,
                  snapshot,
                  createdAt: input.version.createdAt
                })
              }));
              await transaction.auditEvent.create(stryMutAct_9fa48("516") ? {} : (stryCov_9fa48("516"), {
                data: stryMutAct_9fa48("517") ? {} : (stryCov_9fa48("517"), {
                  id: input.audit.id,
                  actorId: input.audit.actorId,
                  actorIp: input.audit.actorIp,
                  action: input.audit.action,
                  targetType: input.audit.targetType,
                  targetId: input.audit.targetId,
                  summary: input.audit.summary,
                  createdAt: input.audit.occurredAt
                })
              }));
            }
          });
        }
      } catch (error: unknown) {
        if (stryMutAct_9fa48("518")) {
          {}
        } else {
          stryCov_9fa48("518");
          if (stryMutAct_9fa48("520") ? false : stryMutAct_9fa48("519") ? true : (stryCov_9fa48("519", "520"), isUniqueConstraintError(error))) {
            if (stryMutAct_9fa48("521")) {
              {}
            } else {
              stryCov_9fa48("521");
              throw new CreateDraftSlugConflictError();
            }
          }
          throw error;
        }
      }
    }
  }
}
function toPersistedType(type: ContentType): PersistedContentType {
  if (stryMutAct_9fa48("522")) {
    {}
  } else {
    stryCov_9fa48("522");
    return (stryMutAct_9fa48("525") ? type !== ContentType.Article : stryMutAct_9fa48("524") ? false : stryMutAct_9fa48("523") ? true : (stryCov_9fa48("523", "524", "525"), type === ContentType.Article)) ? stryMutAct_9fa48("526") ? "" : (stryCov_9fa48("526"), 'ARTICLE') : stryMutAct_9fa48("527") ? "" : (stryCov_9fa48("527"), 'PAGE');
  }
}
function isUniqueConstraintError(error: unknown): boolean {
  if (stryMutAct_9fa48("528")) {
    {}
  } else {
    stryCov_9fa48("528");
    return stryMutAct_9fa48("531") ? typeof error === 'object' && error !== null && 'code' in error || error.code === 'P2002' : stryMutAct_9fa48("530") ? false : stryMutAct_9fa48("529") ? true : (stryCov_9fa48("529", "530", "531"), (stryMutAct_9fa48("533") ? typeof error === 'object' && error !== null || 'code' in error : stryMutAct_9fa48("532") ? true : (stryCov_9fa48("532", "533"), (stryMutAct_9fa48("535") ? typeof error === 'object' || error !== null : stryMutAct_9fa48("534") ? true : (stryCov_9fa48("534", "535"), (stryMutAct_9fa48("537") ? typeof error !== 'object' : stryMutAct_9fa48("536") ? true : (stryCov_9fa48("536", "537"), typeof error === (stryMutAct_9fa48("538") ? "" : (stryCov_9fa48("538"), 'object')))) && (stryMutAct_9fa48("540") ? error === null : stryMutAct_9fa48("539") ? true : (stryCov_9fa48("539", "540"), error !== null)))) && (stryMutAct_9fa48("541") ? "" : (stryCov_9fa48("541"), 'code')) in error)) && (stryMutAct_9fa48("543") ? error.code !== 'P2002' : stryMutAct_9fa48("542") ? true : (stryCov_9fa48("542", "543"), error.code === (stryMutAct_9fa48("544") ? "" : (stryCov_9fa48("544"), 'P2002')))));
  }
}