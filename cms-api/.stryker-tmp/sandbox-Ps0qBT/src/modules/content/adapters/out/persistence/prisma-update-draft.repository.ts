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
const statusByPersistedValue: Record<PersistedStatus, ContentStatus> = stryMutAct_9fa48("589") ? {} : (stryCov_9fa48("589"), {
  DRAFT: ContentStatus.Draft,
  IN_REVIEW: ContentStatus.InReview,
  PUBLISHED: ContentStatus.Published,
  UNPUBLISHED: ContentStatus.Unpublished,
  ARCHIVED: ContentStatus.Archived
});
export class PrismaUpdateDraftRepository implements UpdateDraftRepository {
  constructor(private readonly dataSource: PrismaUpdateDraftDataSource) {}
  async findById(id: string): Promise<EditableContentRecord | null> {
    if (stryMutAct_9fa48("590")) {
      {}
    } else {
      stryCov_9fa48("590");
      const record = await this.dataSource.content.findUnique(stryMutAct_9fa48("591") ? {} : (stryCov_9fa48("591"), {
        where: stryMutAct_9fa48("592") ? {} : (stryCov_9fa48("592"), {
          id
        })
      }));
      if (stryMutAct_9fa48("595") ? record !== null : stryMutAct_9fa48("594") ? false : stryMutAct_9fa48("593") ? true : (stryCov_9fa48("593", "594", "595"), record === null)) {
        if (stryMutAct_9fa48("596")) {
          {}
        } else {
          stryCov_9fa48("596");
          return null;
        }
      }
      return stryMutAct_9fa48("597") ? {} : (stryCov_9fa48("597"), {
        content: Content.rehydrate(stryMutAct_9fa48("598") ? {} : (stryCov_9fa48("598"), {
          id: record.id,
          type: fromPersistedType(record.type),
          title: record.title,
          authorId: record.authorId,
          slug: Slug.create(record.slug),
          body: (stryMutAct_9fa48("601") ? record.body !== null : stryMutAct_9fa48("600") ? false : stryMutAct_9fa48("599") ? true : (stryCov_9fa48("599", "600", "601"), record.body === null)) ? null : RichTextBody.create(record.body),
          seo: (stryMutAct_9fa48("604") ? record.seoTitle === null || record.seoDescription === null : stryMutAct_9fa48("603") ? false : stryMutAct_9fa48("602") ? true : (stryCov_9fa48("602", "603", "604"), (stryMutAct_9fa48("606") ? record.seoTitle !== null : stryMutAct_9fa48("605") ? true : (stryCov_9fa48("605", "606"), record.seoTitle === null)) && (stryMutAct_9fa48("608") ? record.seoDescription !== null : stryMutAct_9fa48("607") ? true : (stryCov_9fa48("607", "608"), record.seoDescription === null)))) ? null : SeoMetadata.create(stryMutAct_9fa48("609") ? {} : (stryCov_9fa48("609"), {
            title: stryMutAct_9fa48("610") ? record.seoTitle && '' : (stryCov_9fa48("610"), record.seoTitle ?? (stryMutAct_9fa48("611") ? "Stryker was here!" : (stryCov_9fa48("611"), ''))),
            description: stryMutAct_9fa48("612") ? record.seoDescription && '' : (stryCov_9fa48("612"), record.seoDescription ?? (stryMutAct_9fa48("613") ? "Stryker was here!" : (stryCov_9fa48("613"), '')))
          })),
          status: statusByPersistedValue[record.status],
          publishedAt: record.publishedAt
        })),
        revision: record.revision
      });
    }
  }
  async slugExistsExcluding(type: ContentType, slug: string, contentId: string): Promise<boolean> {
    if (stryMutAct_9fa48("614")) {
      {}
    } else {
      stryCov_9fa48("614");
      const record = await this.dataSource.content.findFirst(stryMutAct_9fa48("615") ? {} : (stryCov_9fa48("615"), {
        where: stryMutAct_9fa48("616") ? {} : (stryCov_9fa48("616"), {
          type: toPersistedType(type),
          slug,
          id: stryMutAct_9fa48("617") ? {} : (stryCov_9fa48("617"), {
            not: contentId
          })
        }),
        select: stryMutAct_9fa48("618") ? {} : (stryCov_9fa48("618"), {
          id: stryMutAct_9fa48("619") ? false : (stryCov_9fa48("619"), true)
        })
      }));
      return stryMutAct_9fa48("622") ? record === null : stryMutAct_9fa48("621") ? false : stryMutAct_9fa48("620") ? true : (stryCov_9fa48("620", "621", "622"), record !== null);
    }
  }
  async persistUpdate(input: PersistDraftUpdateInput): Promise<void> {
    if (stryMutAct_9fa48("623")) {
      {}
    } else {
      stryCov_9fa48("623");
      try {
        if (stryMutAct_9fa48("624")) {
          {}
        } else {
          stryCov_9fa48("624");
          await this.dataSource.$transaction(async transaction => {
            if (stryMutAct_9fa48("625")) {
              {}
            } else {
              stryCov_9fa48("625");
              const claimed = await transaction.content.updateMany(stryMutAct_9fa48("626") ? {} : (stryCov_9fa48("626"), {
                where: stryMutAct_9fa48("627") ? {} : (stryCov_9fa48("627"), {
                  id: input.content.id,
                  revision: input.expectedRevision
                }),
                data: stryMutAct_9fa48("628") ? {} : (stryCov_9fa48("628"), {
                  title: input.content.title,
                  slug: input.content.slug.value,
                  body: stryMutAct_9fa48("629") ? input.content.body?.value && null : (stryCov_9fa48("629"), (stryMutAct_9fa48("630") ? input.content.body.value : (stryCov_9fa48("630"), input.content.body?.value)) ?? null),
                  seoTitle: stryMutAct_9fa48("631") ? input.content.seo?.title && null : (stryCov_9fa48("631"), (stryMutAct_9fa48("632") ? input.content.seo.title : (stryCov_9fa48("632"), input.content.seo?.title)) ?? null),
                  seoDescription: stryMutAct_9fa48("633") ? input.content.seo?.description && null : (stryCov_9fa48("633"), (stryMutAct_9fa48("634") ? input.content.seo.description : (stryCov_9fa48("634"), input.content.seo?.description)) ?? null),
                  revision: input.nextRevision
                })
              }));
              if (stryMutAct_9fa48("637") ? claimed.count === 1 : stryMutAct_9fa48("636") ? false : stryMutAct_9fa48("635") ? true : (stryCov_9fa48("635", "636", "637"), claimed.count !== 1)) {
                if (stryMutAct_9fa48("638")) {
                  {}
                } else {
                  stryCov_9fa48("638");
                  throw new UpdateDraftRevisionConflictError();
                }
              }
              await transaction.contentVersion.create(stryMutAct_9fa48("639") ? {} : (stryCov_9fa48("639"), {
                data: stryMutAct_9fa48("640") ? {} : (stryCov_9fa48("640"), {
                  id: input.version.id,
                  contentId: input.content.id,
                  editorId: input.version.editorId,
                  versionNumber: input.version.versionNumber,
                  snapshot: stryMutAct_9fa48("641") ? {} : (stryCov_9fa48("641"), {
                    type: input.content.type,
                    title: input.content.title,
                    slug: input.content.slug.value,
                    body: stryMutAct_9fa48("642") ? input.content.body?.value && null : (stryCov_9fa48("642"), (stryMutAct_9fa48("643") ? input.content.body.value : (stryCov_9fa48("643"), input.content.body?.value)) ?? null),
                    seo: (stryMutAct_9fa48("646") ? input.content.seo !== null : stryMutAct_9fa48("645") ? false : stryMutAct_9fa48("644") ? true : (stryCov_9fa48("644", "645", "646"), input.content.seo === null)) ? null : stryMutAct_9fa48("647") ? {} : (stryCov_9fa48("647"), {
                      title: input.content.seo.title,
                      description: input.content.seo.description
                    }),
                    status: input.content.status
                  }),
                  createdAt: input.version.createdAt
                })
              }));
              await transaction.auditEvent.create(stryMutAct_9fa48("648") ? {} : (stryCov_9fa48("648"), {
                data: stryMutAct_9fa48("649") ? {} : (stryCov_9fa48("649"), {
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
        if (stryMutAct_9fa48("650")) {
          {}
        } else {
          stryCov_9fa48("650");
          if (stryMutAct_9fa48("652") ? false : stryMutAct_9fa48("651") ? true : (stryCov_9fa48("651", "652"), isUniqueConstraintError(error))) {
            if (stryMutAct_9fa48("653")) {
              {}
            } else {
              stryCov_9fa48("653");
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
  if (stryMutAct_9fa48("654")) {
    {}
  } else {
    stryCov_9fa48("654");
    return (stryMutAct_9fa48("657") ? type !== ContentType.Article : stryMutAct_9fa48("656") ? false : stryMutAct_9fa48("655") ? true : (stryCov_9fa48("655", "656", "657"), type === ContentType.Article)) ? stryMutAct_9fa48("658") ? "" : (stryCov_9fa48("658"), 'ARTICLE') : stryMutAct_9fa48("659") ? "" : (stryCov_9fa48("659"), 'PAGE');
  }
}
function fromPersistedType(type: PersistedType): ContentType {
  if (stryMutAct_9fa48("660")) {
    {}
  } else {
    stryCov_9fa48("660");
    return (stryMutAct_9fa48("663") ? type !== 'ARTICLE' : stryMutAct_9fa48("662") ? false : stryMutAct_9fa48("661") ? true : (stryCov_9fa48("661", "662", "663"), type === (stryMutAct_9fa48("664") ? "" : (stryCov_9fa48("664"), 'ARTICLE')))) ? ContentType.Article : ContentType.Page;
  }
}
function isUniqueConstraintError(error: unknown): boolean {
  if (stryMutAct_9fa48("665")) {
    {}
  } else {
    stryCov_9fa48("665");
    return stryMutAct_9fa48("668") ? typeof error === 'object' && error !== null && 'code' in error || error.code === 'P2002' : stryMutAct_9fa48("667") ? false : stryMutAct_9fa48("666") ? true : (stryCov_9fa48("666", "667", "668"), (stryMutAct_9fa48("670") ? typeof error === 'object' && error !== null || 'code' in error : stryMutAct_9fa48("669") ? true : (stryCov_9fa48("669", "670"), (stryMutAct_9fa48("672") ? typeof error === 'object' || error !== null : stryMutAct_9fa48("671") ? true : (stryCov_9fa48("671", "672"), (stryMutAct_9fa48("674") ? typeof error !== 'object' : stryMutAct_9fa48("673") ? true : (stryCov_9fa48("673", "674"), typeof error === (stryMutAct_9fa48("675") ? "" : (stryCov_9fa48("675"), 'object')))) && (stryMutAct_9fa48("677") ? error === null : stryMutAct_9fa48("676") ? true : (stryCov_9fa48("676", "677"), error !== null)))) && (stryMutAct_9fa48("678") ? "" : (stryCov_9fa48("678"), 'code')) in error)) && (stryMutAct_9fa48("680") ? error.code !== 'P2002' : stryMutAct_9fa48("679") ? true : (stryCov_9fa48("679", "680"), error.code === (stryMutAct_9fa48("681") ? "" : (stryCov_9fa48("681"), 'P2002')))));
  }
}