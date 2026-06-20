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
import { ContentStatus, ContentType } from '../../../domain/content-types.js';
import { Content } from '../../../domain/content.js';
import { RichTextBody } from '../../../domain/rich-text-body.js';
import { SeoMetadata } from '../../../domain/seo-metadata.js';
import { Slug } from '../../../domain/slug.js';
import type { EditableContentRecord, PersistDraftUpdateInput, UpdateDraftRepository } from '../../../application/ports/out/update-draft-dependencies.port.js';
import { UpdateDraftRevisionConflictError, UpdateDraftSlugConflictError } from '../../../application/use-cases/update-draft.use-case.js';
type PersistedType = 'ARTICLE' | 'PAGE';
type PersistedStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
type PersistedEditableContent = {
  id: string;
  type: PersistedType;
  title: string;
  slug: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  authorId: string;
  status: PersistedStatus;
  publishedAt: Date | null;
  revision: number;
};
type UpdateTransaction = {
  content: {
    updateMany(query: {
      where: {
        id: string;
        revision: number;
      };
      data: {
        title: string;
        slug: string;
        body: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        revision: number;
      };
    }): Promise<{
      count: number;
    }>;
  };
  contentVersion: {
    create(query: {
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
          status: ContentStatus;
        };
        createdAt: Date;
      };
    }): Promise<unknown>;
  };
  auditEvent: {
    create(query: {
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
    }): Promise<unknown>;
  };
};
export interface PrismaUpdateDraftDataSource {
  content: {
    findUnique(query: {
      where: {
        id: string;
      };
    }): Promise<PersistedEditableContent | null>;
    findFirst(query: {
      where: {
        type: PersistedType;
        slug: string;
        id: {
          not: string;
        };
      };
      select: {
        id: true;
      };
    }): Promise<{
      id: string;
    } | null>;
  };
  $transaction(work: (transaction: UpdateTransaction) => Promise<void>): Promise<void>;
}
const statusByPersistedValue: Record<PersistedStatus, ContentStatus> = stryMutAct_9fa48("501") ? {} : (stryCov_9fa48("501"), {
  DRAFT: ContentStatus.Draft,
  IN_REVIEW: ContentStatus.InReview,
  PUBLISHED: ContentStatus.Published,
  UNPUBLISHED: ContentStatus.Unpublished,
  ARCHIVED: ContentStatus.Archived
});
export class PrismaUpdateDraftRepository implements UpdateDraftRepository {
  constructor(private readonly dataSource: PrismaUpdateDraftDataSource) {}
  async findById(id: string): Promise<EditableContentRecord | null> {
    if (stryMutAct_9fa48("502")) {
      {}
    } else {
      stryCov_9fa48("502");
      const record = await this.dataSource.content.findUnique(stryMutAct_9fa48("503") ? {} : (stryCov_9fa48("503"), {
        where: stryMutAct_9fa48("504") ? {} : (stryCov_9fa48("504"), {
          id
        })
      }));
      if (stryMutAct_9fa48("507") ? record !== null : stryMutAct_9fa48("506") ? false : stryMutAct_9fa48("505") ? true : (stryCov_9fa48("505", "506", "507"), record === null)) {
        if (stryMutAct_9fa48("508")) {
          {}
        } else {
          stryCov_9fa48("508");
          return null;
        }
      }
      return stryMutAct_9fa48("509") ? {} : (stryCov_9fa48("509"), {
        content: Content.rehydrate(stryMutAct_9fa48("510") ? {} : (stryCov_9fa48("510"), {
          id: record.id,
          type: fromPersistedType(record.type),
          title: record.title,
          authorId: record.authorId,
          slug: Slug.create(record.slug),
          body: (stryMutAct_9fa48("513") ? record.body !== null : stryMutAct_9fa48("512") ? false : stryMutAct_9fa48("511") ? true : (stryCov_9fa48("511", "512", "513"), record.body === null)) ? null : RichTextBody.create(record.body),
          seo: (stryMutAct_9fa48("516") ? record.seoTitle === null || record.seoDescription === null : stryMutAct_9fa48("515") ? false : stryMutAct_9fa48("514") ? true : (stryCov_9fa48("514", "515", "516"), (stryMutAct_9fa48("518") ? record.seoTitle !== null : stryMutAct_9fa48("517") ? true : (stryCov_9fa48("517", "518"), record.seoTitle === null)) && (stryMutAct_9fa48("520") ? record.seoDescription !== null : stryMutAct_9fa48("519") ? true : (stryCov_9fa48("519", "520"), record.seoDescription === null)))) ? null : SeoMetadata.create(stryMutAct_9fa48("521") ? {} : (stryCov_9fa48("521"), {
            title: stryMutAct_9fa48("522") ? record.seoTitle && '' : (stryCov_9fa48("522"), record.seoTitle ?? (stryMutAct_9fa48("523") ? "Stryker was here!" : (stryCov_9fa48("523"), ''))),
            description: stryMutAct_9fa48("524") ? record.seoDescription && '' : (stryCov_9fa48("524"), record.seoDescription ?? (stryMutAct_9fa48("525") ? "Stryker was here!" : (stryCov_9fa48("525"), '')))
          })),
          status: statusByPersistedValue[record.status],
          publishedAt: record.publishedAt
        })),
        revision: record.revision
      });
    }
  }
  async slugExistsExcluding(type: ContentType, slug: string, contentId: string): Promise<boolean> {
    if (stryMutAct_9fa48("526")) {
      {}
    } else {
      stryCov_9fa48("526");
      const record = await this.dataSource.content.findFirst(stryMutAct_9fa48("527") ? {} : (stryCov_9fa48("527"), {
        where: stryMutAct_9fa48("528") ? {} : (stryCov_9fa48("528"), {
          type: toPersistedType(type),
          slug,
          id: stryMutAct_9fa48("529") ? {} : (stryCov_9fa48("529"), {
            not: contentId
          })
        }),
        select: stryMutAct_9fa48("530") ? {} : (stryCov_9fa48("530"), {
          id: stryMutAct_9fa48("531") ? false : (stryCov_9fa48("531"), true)
        })
      }));
      return stryMutAct_9fa48("534") ? record === null : stryMutAct_9fa48("533") ? false : stryMutAct_9fa48("532") ? true : (stryCov_9fa48("532", "533", "534"), record !== null);
    }
  }
  async persistUpdate(input: PersistDraftUpdateInput): Promise<void> {
    if (stryMutAct_9fa48("535")) {
      {}
    } else {
      stryCov_9fa48("535");
      try {
        if (stryMutAct_9fa48("536")) {
          {}
        } else {
          stryCov_9fa48("536");
          await this.dataSource.$transaction(async transaction => {
            if (stryMutAct_9fa48("537")) {
              {}
            } else {
              stryCov_9fa48("537");
              const claimed = await transaction.content.updateMany(stryMutAct_9fa48("538") ? {} : (stryCov_9fa48("538"), {
                where: stryMutAct_9fa48("539") ? {} : (stryCov_9fa48("539"), {
                  id: input.content.id,
                  revision: input.expectedRevision
                }),
                data: stryMutAct_9fa48("540") ? {} : (stryCov_9fa48("540"), {
                  title: input.content.title,
                  slug: input.content.slug.value,
                  body: stryMutAct_9fa48("541") ? input.content.body?.value && null : (stryCov_9fa48("541"), (stryMutAct_9fa48("542") ? input.content.body.value : (stryCov_9fa48("542"), input.content.body?.value)) ?? null),
                  seoTitle: stryMutAct_9fa48("543") ? input.content.seo?.title && null : (stryCov_9fa48("543"), (stryMutAct_9fa48("544") ? input.content.seo.title : (stryCov_9fa48("544"), input.content.seo?.title)) ?? null),
                  seoDescription: stryMutAct_9fa48("545") ? input.content.seo?.description && null : (stryCov_9fa48("545"), (stryMutAct_9fa48("546") ? input.content.seo.description : (stryCov_9fa48("546"), input.content.seo?.description)) ?? null),
                  revision: input.nextRevision
                })
              }));
              if (stryMutAct_9fa48("549") ? claimed.count === 1 : stryMutAct_9fa48("548") ? false : stryMutAct_9fa48("547") ? true : (stryCov_9fa48("547", "548", "549"), claimed.count !== 1)) {
                if (stryMutAct_9fa48("550")) {
                  {}
                } else {
                  stryCov_9fa48("550");
                  throw new UpdateDraftRevisionConflictError();
                }
              }
              await transaction.contentVersion.create(stryMutAct_9fa48("551") ? {} : (stryCov_9fa48("551"), {
                data: stryMutAct_9fa48("552") ? {} : (stryCov_9fa48("552"), {
                  id: input.version.id,
                  contentId: input.content.id,
                  editorId: input.version.editorId,
                  versionNumber: input.version.versionNumber,
                  snapshot: stryMutAct_9fa48("553") ? {} : (stryCov_9fa48("553"), {
                    type: input.content.type,
                    title: input.content.title,
                    slug: input.content.slug.value,
                    body: stryMutAct_9fa48("554") ? input.content.body?.value && null : (stryCov_9fa48("554"), (stryMutAct_9fa48("555") ? input.content.body.value : (stryCov_9fa48("555"), input.content.body?.value)) ?? null),
                    seo: (stryMutAct_9fa48("558") ? input.content.seo !== null : stryMutAct_9fa48("557") ? false : stryMutAct_9fa48("556") ? true : (stryCov_9fa48("556", "557", "558"), input.content.seo === null)) ? null : stryMutAct_9fa48("559") ? {} : (stryCov_9fa48("559"), {
                      title: input.content.seo.title,
                      description: input.content.seo.description
                    }),
                    status: input.content.status
                  }),
                  createdAt: input.version.createdAt
                })
              }));
              await transaction.auditEvent.create(stryMutAct_9fa48("560") ? {} : (stryCov_9fa48("560"), {
                data: stryMutAct_9fa48("561") ? {} : (stryCov_9fa48("561"), {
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
        if (stryMutAct_9fa48("562")) {
          {}
        } else {
          stryCov_9fa48("562");
          if (stryMutAct_9fa48("564") ? false : stryMutAct_9fa48("563") ? true : (stryCov_9fa48("563", "564"), isUniqueConstraintError(error))) {
            if (stryMutAct_9fa48("565")) {
              {}
            } else {
              stryCov_9fa48("565");
              throw new UpdateDraftSlugConflictError();
            }
          }
          throw error;
        }
      }
    }
  }
}
function toPersistedType(type: ContentType): PersistedType {
  if (stryMutAct_9fa48("566")) {
    {}
  } else {
    stryCov_9fa48("566");
    return (stryMutAct_9fa48("569") ? type !== ContentType.Article : stryMutAct_9fa48("568") ? false : stryMutAct_9fa48("567") ? true : (stryCov_9fa48("567", "568", "569"), type === ContentType.Article)) ? stryMutAct_9fa48("570") ? "" : (stryCov_9fa48("570"), 'ARTICLE') : stryMutAct_9fa48("571") ? "" : (stryCov_9fa48("571"), 'PAGE');
  }
}
function fromPersistedType(type: PersistedType): ContentType {
  if (stryMutAct_9fa48("572")) {
    {}
  } else {
    stryCov_9fa48("572");
    return (stryMutAct_9fa48("575") ? type !== 'ARTICLE' : stryMutAct_9fa48("574") ? false : stryMutAct_9fa48("573") ? true : (stryCov_9fa48("573", "574", "575"), type === (stryMutAct_9fa48("576") ? "" : (stryCov_9fa48("576"), 'ARTICLE')))) ? ContentType.Article : ContentType.Page;
  }
}
function isUniqueConstraintError(error: unknown): boolean {
  if (stryMutAct_9fa48("577")) {
    {}
  } else {
    stryCov_9fa48("577");
    return stryMutAct_9fa48("580") ? typeof error === 'object' && error !== null && 'code' in error || error.code === 'P2002' : stryMutAct_9fa48("579") ? false : stryMutAct_9fa48("578") ? true : (stryCov_9fa48("578", "579", "580"), (stryMutAct_9fa48("582") ? typeof error === 'object' && error !== null || 'code' in error : stryMutAct_9fa48("581") ? true : (stryCov_9fa48("581", "582"), (stryMutAct_9fa48("584") ? typeof error === 'object' || error !== null : stryMutAct_9fa48("583") ? true : (stryCov_9fa48("583", "584"), (stryMutAct_9fa48("586") ? typeof error !== 'object' : stryMutAct_9fa48("585") ? true : (stryCov_9fa48("585", "586"), typeof error === (stryMutAct_9fa48("587") ? "" : (stryCov_9fa48("587"), 'object')))) && (stryMutAct_9fa48("589") ? error === null : stryMutAct_9fa48("588") ? true : (stryCov_9fa48("588", "589"), error !== null)))) && (stryMutAct_9fa48("590") ? "" : (stryCov_9fa48("590"), 'code')) in error)) && (stryMutAct_9fa48("592") ? error.code !== 'P2002' : stryMutAct_9fa48("591") ? true : (stryCov_9fa48("591", "592"), error.code === (stryMutAct_9fa48("593") ? "" : (stryCov_9fa48("593"), 'P2002')))));
  }
}