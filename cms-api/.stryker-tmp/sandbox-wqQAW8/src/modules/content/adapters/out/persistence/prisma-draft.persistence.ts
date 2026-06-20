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
    if (stryMutAct_9fa48("420")) {
      {}
    } else {
      stryCov_9fa48("420");
      const record = await this.dataSource.content.findUnique(stryMutAct_9fa48("421") ? {} : (stryCov_9fa48("421"), {
        where: stryMutAct_9fa48("422") ? {} : (stryCov_9fa48("422"), {
          type_slug: stryMutAct_9fa48("423") ? {} : (stryCov_9fa48("423"), {
            type: toPersistedType(type),
            slug
          })
        }),
        select: stryMutAct_9fa48("424") ? {} : (stryCov_9fa48("424"), {
          id: stryMutAct_9fa48("425") ? false : (stryCov_9fa48("425"), true)
        })
      }));
      return stryMutAct_9fa48("428") ? record === null : stryMutAct_9fa48("427") ? false : stryMutAct_9fa48("426") ? true : (stryCov_9fa48("426", "427", "428"), record !== null);
    }
  }
  async persist(input: PersistDraftInput): Promise<void> {
    if (stryMutAct_9fa48("429")) {
      {}
    } else {
      stryCov_9fa48("429");
      try {
        if (stryMutAct_9fa48("430")) {
          {}
        } else {
          stryCov_9fa48("430");
          await this.dataSource.$transaction(async transaction => {
            if (stryMutAct_9fa48("431")) {
              {}
            } else {
              stryCov_9fa48("431");
              const snapshot = stryMutAct_9fa48("432") ? {} : (stryCov_9fa48("432"), {
                type: input.content.type,
                title: input.content.title,
                slug: input.content.slug.value,
                body: stryMutAct_9fa48("433") ? input.content.body?.value && null : (stryCov_9fa48("433"), (stryMutAct_9fa48("434") ? input.content.body.value : (stryCov_9fa48("434"), input.content.body?.value)) ?? null),
                seo: (stryMutAct_9fa48("437") ? input.content.seo !== null : stryMutAct_9fa48("436") ? false : stryMutAct_9fa48("435") ? true : (stryCov_9fa48("435", "436", "437"), input.content.seo === null)) ? null : stryMutAct_9fa48("438") ? {} : (stryCov_9fa48("438"), {
                  title: input.content.seo.title,
                  description: input.content.seo.description
                }),
                status: input.content.status
              });
              await transaction.content.create(stryMutAct_9fa48("439") ? {} : (stryCov_9fa48("439"), {
                data: stryMutAct_9fa48("440") ? {} : (stryCov_9fa48("440"), {
                  id: input.content.id,
                  type: toPersistedType(input.content.type),
                  title: input.content.title,
                  slug: input.content.slug.value,
                  body: stryMutAct_9fa48("441") ? input.content.body?.value && null : (stryCov_9fa48("441"), (stryMutAct_9fa48("442") ? input.content.body.value : (stryCov_9fa48("442"), input.content.body?.value)) ?? null),
                  seoTitle: stryMutAct_9fa48("443") ? input.content.seo?.title && null : (stryCov_9fa48("443"), (stryMutAct_9fa48("444") ? input.content.seo.title : (stryCov_9fa48("444"), input.content.seo?.title)) ?? null),
                  seoDescription: stryMutAct_9fa48("445") ? input.content.seo?.description && null : (stryCov_9fa48("445"), (stryMutAct_9fa48("446") ? input.content.seo.description : (stryCov_9fa48("446"), input.content.seo?.description)) ?? null),
                  authorId: input.content.authorId,
                  status: stryMutAct_9fa48("447") ? "" : (stryCov_9fa48("447"), 'DRAFT')
                })
              }));
              await transaction.contentVersion.create(stryMutAct_9fa48("448") ? {} : (stryCov_9fa48("448"), {
                data: stryMutAct_9fa48("449") ? {} : (stryCov_9fa48("449"), {
                  id: input.version.id,
                  contentId: input.content.id,
                  editorId: input.version.editorId,
                  versionNumber: 1,
                  snapshot,
                  createdAt: input.version.createdAt
                })
              }));
              await transaction.auditEvent.create(stryMutAct_9fa48("450") ? {} : (stryCov_9fa48("450"), {
                data: stryMutAct_9fa48("451") ? {} : (stryCov_9fa48("451"), {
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
        if (stryMutAct_9fa48("452")) {
          {}
        } else {
          stryCov_9fa48("452");
          if (stryMutAct_9fa48("454") ? false : stryMutAct_9fa48("453") ? true : (stryCov_9fa48("453", "454"), isUniqueConstraintError(error))) {
            if (stryMutAct_9fa48("455")) {
              {}
            } else {
              stryCov_9fa48("455");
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
  if (stryMutAct_9fa48("456")) {
    {}
  } else {
    stryCov_9fa48("456");
    return (stryMutAct_9fa48("459") ? type !== ContentType.Article : stryMutAct_9fa48("458") ? false : stryMutAct_9fa48("457") ? true : (stryCov_9fa48("457", "458", "459"), type === ContentType.Article)) ? stryMutAct_9fa48("460") ? "" : (stryCov_9fa48("460"), 'ARTICLE') : stryMutAct_9fa48("461") ? "" : (stryCov_9fa48("461"), 'PAGE');
  }
}
function isUniqueConstraintError(error: unknown): boolean {
  if (stryMutAct_9fa48("462")) {
    {}
  } else {
    stryCov_9fa48("462");
    return stryMutAct_9fa48("465") ? typeof error === 'object' && error !== null && 'code' in error || error.code === 'P2002' : stryMutAct_9fa48("464") ? false : stryMutAct_9fa48("463") ? true : (stryCov_9fa48("463", "464", "465"), (stryMutAct_9fa48("467") ? typeof error === 'object' && error !== null || 'code' in error : stryMutAct_9fa48("466") ? true : (stryCov_9fa48("466", "467"), (stryMutAct_9fa48("469") ? typeof error === 'object' || error !== null : stryMutAct_9fa48("468") ? true : (stryCov_9fa48("468", "469"), (stryMutAct_9fa48("471") ? typeof error !== 'object' : stryMutAct_9fa48("470") ? true : (stryCov_9fa48("470", "471"), typeof error === (stryMutAct_9fa48("472") ? "" : (stryCov_9fa48("472"), 'object')))) && (stryMutAct_9fa48("474") ? error === null : stryMutAct_9fa48("473") ? true : (stryCov_9fa48("473", "474"), error !== null)))) && (stryMutAct_9fa48("475") ? "" : (stryCov_9fa48("475"), 'code')) in error)) && (stryMutAct_9fa48("477") ? error.code !== 'P2002' : stryMutAct_9fa48("476") ? true : (stryCov_9fa48("476", "477"), error.code === (stryMutAct_9fa48("478") ? "" : (stryCov_9fa48("478"), 'P2002')))));
  }
}