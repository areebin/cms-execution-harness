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
import type { PersistContentSubmissionInput, SubmitContentRepository } from '../../../application/ports/out/submit-content-dependencies.port.js';
import { SubmitContentRevisionConflictError } from '../../../application/use-cases/submit-content.use-case.js';
import type { Content } from '../../../domain/content.js';
import type { ContentStatus, ContentType } from '../../../domain/content-types.js';
type SubmitTransaction = {
  content: {
    updateMany(query: {
      where: {
        id: string;
        revision: number;
      };
      data: {
        status: 'IN_REVIEW';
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
export interface PrismaSubmitContentDataSource {
  $transaction(work: (transaction: SubmitTransaction) => Promise<void>): Promise<void>;
}
export class PrismaSubmitContentPersistence implements SubmitContentRepository {
  constructor(private readonly reader: ContentReader, private readonly dataSource: PrismaSubmitContentDataSource) {}
  findById(id: string): Promise<{
    content: Content;
    revision: number;
  } | null> {
    if (stryMutAct_9fa48("567")) {
      {}
    } else {
      stryCov_9fa48("567");
      return this.reader.findById(id);
    }
  }
  async persistSubmission(input: PersistContentSubmissionInput): Promise<void> {
    if (stryMutAct_9fa48("568")) {
      {}
    } else {
      stryCov_9fa48("568");
      await this.dataSource.$transaction(async transaction => {
        if (stryMutAct_9fa48("569")) {
          {}
        } else {
          stryCov_9fa48("569");
          const claimed = await transaction.content.updateMany(stryMutAct_9fa48("570") ? {} : (stryCov_9fa48("570"), {
            where: stryMutAct_9fa48("571") ? {} : (stryCov_9fa48("571"), {
              id: input.content.id,
              revision: input.expectedRevision
            }),
            data: stryMutAct_9fa48("572") ? {} : (stryCov_9fa48("572"), {
              status: stryMutAct_9fa48("573") ? "" : (stryCov_9fa48("573"), 'IN_REVIEW'),
              revision: input.nextRevision
            })
          }));
          if (stryMutAct_9fa48("576") ? claimed.count === 1 : stryMutAct_9fa48("575") ? false : stryMutAct_9fa48("574") ? true : (stryCov_9fa48("574", "575", "576"), claimed.count !== 1)) {
            if (stryMutAct_9fa48("577")) {
              {}
            } else {
              stryCov_9fa48("577");
              throw new SubmitContentRevisionConflictError();
            }
          }
          await transaction.contentVersion.create(stryMutAct_9fa48("578") ? {} : (stryCov_9fa48("578"), {
            data: stryMutAct_9fa48("579") ? {} : (stryCov_9fa48("579"), {
              id: input.version.id,
              contentId: input.content.id,
              editorId: input.version.editorId,
              versionNumber: input.version.versionNumber,
              snapshot: stryMutAct_9fa48("580") ? {} : (stryCov_9fa48("580"), {
                type: input.content.type,
                title: input.content.title,
                slug: input.content.slug.value,
                body: stryMutAct_9fa48("581") ? input.content.body?.value && null : (stryCov_9fa48("581"), (stryMutAct_9fa48("582") ? input.content.body.value : (stryCov_9fa48("582"), input.content.body?.value)) ?? null),
                seo: (stryMutAct_9fa48("585") ? input.content.seo !== null : stryMutAct_9fa48("584") ? false : stryMutAct_9fa48("583") ? true : (stryCov_9fa48("583", "584", "585"), input.content.seo === null)) ? null : stryMutAct_9fa48("586") ? {} : (stryCov_9fa48("586"), {
                  title: input.content.seo.title,
                  description: input.content.seo.description
                }),
                status: input.content.status
              }),
              createdAt: input.version.createdAt
            })
          }));
          await transaction.auditEvent.create(stryMutAct_9fa48("587") ? {} : (stryCov_9fa48("587"), {
            data: stryMutAct_9fa48("588") ? {} : (stryCov_9fa48("588"), {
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