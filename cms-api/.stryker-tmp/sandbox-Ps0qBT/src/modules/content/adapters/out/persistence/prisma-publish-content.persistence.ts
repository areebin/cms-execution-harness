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
import type { ContentRepository, PersistContentPublicationInput } from '../../../application/ports/out/publish-content-dependencies.port.js';
import { PublishContentRevisionConflictError } from '../../../application/use-cases/publish-content.use-case.js';
import type { Content } from '../../../domain/content.js';
import type { ContentStatus, ContentType } from '../../../domain/content-types.js';
type PublishTransaction = {
  content: {
    updateMany(query: {
      where: {
        id: string;
        revision: number;
        status: 'IN_REVIEW';
      };
      data: {
        status: 'PUBLISHED';
        publishedAt: Date;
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
type ContentReader = {
  findById(id: string): Promise<{
    content: Content;
    revision: number;
  } | null>;
};
export interface PrismaPublishContentDataSource {
  $transaction(work: (transaction: PublishTransaction) => Promise<void>): Promise<void>;
}
export class PrismaPublishContentPersistence implements ContentRepository {
  constructor(private readonly reader: ContentReader, private readonly dataSource: PrismaPublishContentDataSource) {}
  findById(id: string): Promise<{
    content: Content;
    revision: number;
  } | null> {
    if (stryMutAct_9fa48("545")) {
      {}
    } else {
      stryCov_9fa48("545");
      return this.reader.findById(id);
    }
  }
  async persistPublication(input: PersistContentPublicationInput): Promise<void> {
    if (stryMutAct_9fa48("546")) {
      {}
    } else {
      stryCov_9fa48("546");
      await this.dataSource.$transaction(async transaction => {
        if (stryMutAct_9fa48("547")) {
          {}
        } else {
          stryCov_9fa48("547");
          const claimed = await transaction.content.updateMany(stryMutAct_9fa48("548") ? {} : (stryCov_9fa48("548"), {
            where: stryMutAct_9fa48("549") ? {} : (stryCov_9fa48("549"), {
              id: input.content.id,
              revision: input.expectedRevision,
              status: stryMutAct_9fa48("550") ? "" : (stryCov_9fa48("550"), 'IN_REVIEW')
            }),
            data: stryMutAct_9fa48("551") ? {} : (stryCov_9fa48("551"), {
              status: stryMutAct_9fa48("552") ? "" : (stryCov_9fa48("552"), 'PUBLISHED'),
              publishedAt: input.content.publishedAt as Date,
              revision: input.nextRevision
            })
          }));
          if (stryMutAct_9fa48("555") ? claimed.count === 1 : stryMutAct_9fa48("554") ? false : stryMutAct_9fa48("553") ? true : (stryCov_9fa48("553", "554", "555"), claimed.count !== 1)) throw new PublishContentRevisionConflictError();
          await transaction.contentVersion.create(stryMutAct_9fa48("556") ? {} : (stryCov_9fa48("556"), {
            data: stryMutAct_9fa48("557") ? {} : (stryCov_9fa48("557"), {
              id: input.version.id,
              contentId: input.content.id,
              editorId: input.version.editorId,
              versionNumber: input.version.versionNumber,
              snapshot: stryMutAct_9fa48("558") ? {} : (stryCov_9fa48("558"), {
                type: input.content.type,
                title: input.content.title,
                slug: input.content.slug.value,
                body: stryMutAct_9fa48("559") ? input.content.body?.value && null : (stryCov_9fa48("559"), (stryMutAct_9fa48("560") ? input.content.body.value : (stryCov_9fa48("560"), input.content.body?.value)) ?? null),
                seo: (stryMutAct_9fa48("563") ? input.content.seo !== null : stryMutAct_9fa48("562") ? false : stryMutAct_9fa48("561") ? true : (stryCov_9fa48("561", "562", "563"), input.content.seo === null)) ? null : stryMutAct_9fa48("564") ? {} : (stryCov_9fa48("564"), {
                  title: input.content.seo.title,
                  description: input.content.seo.description
                }),
                status: input.content.status
              }),
              createdAt: input.version.createdAt
            })
          }));
          await transaction.auditEvent.create(stryMutAct_9fa48("565") ? {} : (stryCov_9fa48("565"), {
            data: stryMutAct_9fa48("566") ? {} : (stryCov_9fa48("566"), {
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
  }
}