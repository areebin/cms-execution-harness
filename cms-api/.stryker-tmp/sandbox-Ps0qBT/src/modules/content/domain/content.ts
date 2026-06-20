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
import { ContentStatus } from './content-types.js';
import type { ContentType } from './content-types.js';
import type { RichTextBody } from './rich-text-body.js';
import type { SeoMetadata } from './seo-metadata.js';
import { Slug } from './slug.js';
export type ContentPublishedEvent = {
  type: 'ContentPublished';
  contentId: string;
  occurredAt: Date;
};
export type ContentDomainEvent = ContentPublishedEvent;
export class InvalidContentTransitionError extends Error {
  constructor(from: ContentStatus, to: ContentStatus) {
    if (stryMutAct_9fa48("909")) {
      {}
    } else {
      stryCov_9fa48("909");
      super(stryMutAct_9fa48("910") ? `` : (stryCov_9fa48("910"), `Cannot transition content from ${from} to ${to}`));
      this.name = stryMutAct_9fa48("911") ? "" : (stryCov_9fa48("911"), 'InvalidContentTransitionError');
    }
  }
}
export class PublishRequirementsError extends Error {
  constructor(public readonly missingRequirements: readonly string[]) {
    super(stryMutAct_9fa48("912") ? `` : (stryCov_9fa48("912"), `Cannot publish content: missing ${missingRequirements.join(stryMutAct_9fa48("913") ? "" : (stryCov_9fa48("913"), ', '))}`));
    this.name = stryMutAct_9fa48("914") ? "" : (stryCov_9fa48("914"), 'PublishRequirementsError');
  }
}
export class ContentNotEditableError extends Error {
  constructor(status: ContentStatus) {
    if (stryMutAct_9fa48("915")) {
      {}
    } else {
      stryCov_9fa48("915");
      super(stryMutAct_9fa48("916") ? `` : (stryCov_9fa48("916"), `Content cannot be edited while ${status}`));
      this.name = stryMutAct_9fa48("917") ? "" : (stryCov_9fa48("917"), 'ContentNotEditableError');
    }
  }
}
type CreateDraftInput = {
  id: string;
  type: ContentType;
  title: string;
  authorId: string;
  slug?: Slug;
  body?: RichTextBody;
  seo?: SeoMetadata;
};
type RehydrateContentInput = Omit<CreateDraftInput, 'slug' | 'body' | 'seo'> & {
  slug: Slug;
  body: RichTextBody | null;
  seo: SeoMetadata | null;
  status: ContentStatus;
  publishedAt: Date | null;
};
type EditDraftInput = {
  title: string;
  slug: Slug;
  body: RichTextBody | null;
  seo: SeoMetadata | null;
};
export class Content {
  private readonly events: ContentDomainEvent[] = stryMutAct_9fa48("918") ? ["Stryker was here"] : (stryCov_9fa48("918"), []);
  private constructor(public readonly id: string, public readonly type: ContentType, public readonly authorId: string, private currentTitle: string, private currentSlug: Slug, private currentBody: RichTextBody | null, private currentSeo: SeoMetadata | null, private currentStatus: ContentStatus, private currentPublishedAt: Date | null) {}
  static createDraft(input: CreateDraftInput): Content {
    if (stryMutAct_9fa48("919")) {
      {}
    } else {
      stryCov_9fa48("919");
      const title = stryMutAct_9fa48("920") ? input.title : (stryCov_9fa48("920"), input.title.trim());
      if (stryMutAct_9fa48("923") ? title.length !== 0 : stryMutAct_9fa48("922") ? false : stryMutAct_9fa48("921") ? true : (stryCov_9fa48("921", "922", "923"), title.length === 0)) {
        if (stryMutAct_9fa48("924")) {
          {}
        } else {
          stryCov_9fa48("924");
          throw new Error(stryMutAct_9fa48("925") ? "" : (stryCov_9fa48("925"), 'Content title is required'));
        }
      }
      return new Content(input.id, input.type, input.authorId, title, stryMutAct_9fa48("926") ? input.slug && Slug.create(title) : (stryCov_9fa48("926"), input.slug ?? Slug.create(title)), stryMutAct_9fa48("927") ? input.body && null : (stryCov_9fa48("927"), input.body ?? null), stryMutAct_9fa48("928") ? input.seo && null : (stryCov_9fa48("928"), input.seo ?? null), ContentStatus.Draft, null);
    }
  }
  static rehydrate(input: RehydrateContentInput): Content {
    if (stryMutAct_9fa48("929")) {
      {}
    } else {
      stryCov_9fa48("929");
      return new Content(input.id, input.type, input.authorId, input.title, input.slug, input.body, input.seo, input.status, input.publishedAt);
    }
  }
  get title(): string {
    if (stryMutAct_9fa48("930")) {
      {}
    } else {
      stryCov_9fa48("930");
      return this.currentTitle;
    }
  }
  get slug(): Slug {
    if (stryMutAct_9fa48("931")) {
      {}
    } else {
      stryCov_9fa48("931");
      return this.currentSlug;
    }
  }
  get body(): RichTextBody | null {
    if (stryMutAct_9fa48("932")) {
      {}
    } else {
      stryCov_9fa48("932");
      return this.currentBody;
    }
  }
  get seo(): SeoMetadata | null {
    if (stryMutAct_9fa48("933")) {
      {}
    } else {
      stryCov_9fa48("933");
      return this.currentSeo;
    }
  }
  get status(): ContentStatus {
    if (stryMutAct_9fa48("934")) {
      {}
    } else {
      stryCov_9fa48("934");
      return this.currentStatus;
    }
  }
  get publishedAt(): Date | null {
    if (stryMutAct_9fa48("935")) {
      {}
    } else {
      stryCov_9fa48("935");
      return this.currentPublishedAt;
    }
  }
  editDraft(input: EditDraftInput): void {
    if (stryMutAct_9fa48("936")) {
      {}
    } else {
      stryCov_9fa48("936");
      if (stryMutAct_9fa48("939") ? this.currentStatus === ContentStatus.Draft : stryMutAct_9fa48("938") ? false : stryMutAct_9fa48("937") ? true : (stryCov_9fa48("937", "938", "939"), this.currentStatus !== ContentStatus.Draft)) {
        if (stryMutAct_9fa48("940")) {
          {}
        } else {
          stryCov_9fa48("940");
          throw new ContentNotEditableError(this.currentStatus);
        }
      }
      const title = stryMutAct_9fa48("941") ? input.title : (stryCov_9fa48("941"), input.title.trim());
      if (stryMutAct_9fa48("944") ? title.length !== 0 : stryMutAct_9fa48("943") ? false : stryMutAct_9fa48("942") ? true : (stryCov_9fa48("942", "943", "944"), title.length === 0)) {
        if (stryMutAct_9fa48("945")) {
          {}
        } else {
          stryCov_9fa48("945");
          throw new Error(stryMutAct_9fa48("946") ? "" : (stryCov_9fa48("946"), 'Content title is required'));
        }
      }
      this.currentTitle = title;
      this.currentSlug = input.slug;
      this.currentBody = input.body;
      this.currentSeo = input.seo;
    }
  }
  submitForReview(): void {
    if (stryMutAct_9fa48("947")) {
      {}
    } else {
      stryCov_9fa48("947");
      this.transitionTo(ContentStatus.InReview);
    }
  }
  publish(occurredAt: Date): void {
    if (stryMutAct_9fa48("948")) {
      {}
    } else {
      stryCov_9fa48("948");
      this.assertCanTransitionTo(ContentStatus.Published);
      this.assertPublishRequirementsMet();
      this.currentStatus = ContentStatus.Published;
      this.currentPublishedAt = occurredAt;
      this.events.push(stryMutAct_9fa48("949") ? {} : (stryCov_9fa48("949"), {
        type: stryMutAct_9fa48("950") ? "" : (stryCov_9fa48("950"), 'ContentPublished'),
        contentId: this.id,
        occurredAt
      }));
    }
  }
  unpublish(): void {
    if (stryMutAct_9fa48("951")) {
      {}
    } else {
      stryCov_9fa48("951");
      this.transitionTo(ContentStatus.Unpublished);
    }
  }
  archive(): void {
    if (stryMutAct_9fa48("952")) {
      {}
    } else {
      stryCov_9fa48("952");
      this.transitionTo(ContentStatus.Archived);
    }
  }
  pullDomainEvents(): ContentDomainEvent[] {
    if (stryMutAct_9fa48("953")) {
      {}
    } else {
      stryCov_9fa48("953");
      return this.events.splice(0);
    }
  }
  private transitionTo(nextStatus: ContentStatus): void {
    if (stryMutAct_9fa48("954")) {
      {}
    } else {
      stryCov_9fa48("954");
      this.assertCanTransitionTo(nextStatus);
      this.currentStatus = nextStatus;
    }
  }
  private assertCanTransitionTo(nextStatus: ContentStatus): void {
    if (stryMutAct_9fa48("955")) {
      {}
    } else {
      stryCov_9fa48("955");
      if (stryMutAct_9fa48("958") ? false : stryMutAct_9fa48("957") ? true : stryMutAct_9fa48("956") ? this.canTransitionTo(nextStatus) : (stryCov_9fa48("956", "957", "958"), !this.canTransitionTo(nextStatus))) {
        if (stryMutAct_9fa48("959")) {
          {}
        } else {
          stryCov_9fa48("959");
          throw new InvalidContentTransitionError(this.currentStatus, nextStatus);
        }
      }
    }
  }
  private canTransitionTo(nextStatus: ContentStatus): boolean {
    if (stryMutAct_9fa48("960")) {
      {}
    } else {
      stryCov_9fa48("960");
      return stryMutAct_9fa48("963") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published || this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished || this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Draft) && this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Archived : stryMutAct_9fa48("962") ? false : stryMutAct_9fa48("961") ? true : (stryCov_9fa48("961", "962", "963"), (stryMutAct_9fa48("965") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published || this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished) && this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Draft : stryMutAct_9fa48("964") ? false : (stryCov_9fa48("964", "965"), (stryMutAct_9fa48("967") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published) && this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished : stryMutAct_9fa48("966") ? false : (stryCov_9fa48("966", "967"), (stryMutAct_9fa48("969") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft) && this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published : stryMutAct_9fa48("968") ? false : (stryCov_9fa48("968", "969"), (stryMutAct_9fa48("971") ? this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview && this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft : stryMutAct_9fa48("970") ? false : (stryCov_9fa48("970", "971"), (stryMutAct_9fa48("973") ? this.currentStatus === ContentStatus.Draft || nextStatus === ContentStatus.InReview : stryMutAct_9fa48("972") ? false : (stryCov_9fa48("972", "973"), (stryMutAct_9fa48("975") ? this.currentStatus !== ContentStatus.Draft : stryMutAct_9fa48("974") ? true : (stryCov_9fa48("974", "975"), this.currentStatus === ContentStatus.Draft)) && (stryMutAct_9fa48("977") ? nextStatus !== ContentStatus.InReview : stryMutAct_9fa48("976") ? true : (stryCov_9fa48("976", "977"), nextStatus === ContentStatus.InReview)))) || (stryMutAct_9fa48("979") ? this.currentStatus === ContentStatus.InReview || nextStatus === ContentStatus.Draft : stryMutAct_9fa48("978") ? false : (stryCov_9fa48("978", "979"), (stryMutAct_9fa48("981") ? this.currentStatus !== ContentStatus.InReview : stryMutAct_9fa48("980") ? true : (stryCov_9fa48("980", "981"), this.currentStatus === ContentStatus.InReview)) && (stryMutAct_9fa48("983") ? nextStatus !== ContentStatus.Draft : stryMutAct_9fa48("982") ? true : (stryCov_9fa48("982", "983"), nextStatus === ContentStatus.Draft)))))) || (stryMutAct_9fa48("985") ? this.currentStatus === ContentStatus.InReview || nextStatus === ContentStatus.Published : stryMutAct_9fa48("984") ? false : (stryCov_9fa48("984", "985"), (stryMutAct_9fa48("987") ? this.currentStatus !== ContentStatus.InReview : stryMutAct_9fa48("986") ? true : (stryCov_9fa48("986", "987"), this.currentStatus === ContentStatus.InReview)) && (stryMutAct_9fa48("989") ? nextStatus !== ContentStatus.Published : stryMutAct_9fa48("988") ? true : (stryCov_9fa48("988", "989"), nextStatus === ContentStatus.Published)))))) || (stryMutAct_9fa48("991") ? this.currentStatus === ContentStatus.Published || nextStatus === ContentStatus.Unpublished : stryMutAct_9fa48("990") ? false : (stryCov_9fa48("990", "991"), (stryMutAct_9fa48("993") ? this.currentStatus !== ContentStatus.Published : stryMutAct_9fa48("992") ? true : (stryCov_9fa48("992", "993"), this.currentStatus === ContentStatus.Published)) && (stryMutAct_9fa48("995") ? nextStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("994") ? true : (stryCov_9fa48("994", "995"), nextStatus === ContentStatus.Unpublished)))))) || (stryMutAct_9fa48("997") ? this.currentStatus === ContentStatus.Unpublished || nextStatus === ContentStatus.Draft : stryMutAct_9fa48("996") ? false : (stryCov_9fa48("996", "997"), (stryMutAct_9fa48("999") ? this.currentStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("998") ? true : (stryCov_9fa48("998", "999"), this.currentStatus === ContentStatus.Unpublished)) && (stryMutAct_9fa48("1001") ? nextStatus !== ContentStatus.Draft : stryMutAct_9fa48("1000") ? true : (stryCov_9fa48("1000", "1001"), nextStatus === ContentStatus.Draft)))))) || (stryMutAct_9fa48("1003") ? this.currentStatus === ContentStatus.Unpublished || nextStatus === ContentStatus.Archived : stryMutAct_9fa48("1002") ? false : (stryCov_9fa48("1002", "1003"), (stryMutAct_9fa48("1005") ? this.currentStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("1004") ? true : (stryCov_9fa48("1004", "1005"), this.currentStatus === ContentStatus.Unpublished)) && (stryMutAct_9fa48("1007") ? nextStatus !== ContentStatus.Archived : stryMutAct_9fa48("1006") ? true : (stryCov_9fa48("1006", "1007"), nextStatus === ContentStatus.Archived)))));
    }
  }
  private assertPublishRequirementsMet(): void {
    if (stryMutAct_9fa48("1008")) {
      {}
    } else {
      stryCov_9fa48("1008");
      const missing = stryMutAct_9fa48("1009") ? [this.body === null ? 'body' : null, this.seo === null || this.seo.description.trim().length === 0 ? 'seo description' : null] : (stryCov_9fa48("1009"), (stryMutAct_9fa48("1010") ? [] : (stryCov_9fa48("1010"), [(stryMutAct_9fa48("1013") ? this.body !== null : stryMutAct_9fa48("1012") ? false : stryMutAct_9fa48("1011") ? true : (stryCov_9fa48("1011", "1012", "1013"), this.body === null)) ? stryMutAct_9fa48("1014") ? "" : (stryCov_9fa48("1014"), 'body') : null, (stryMutAct_9fa48("1017") ? this.seo === null && this.seo.description.trim().length === 0 : stryMutAct_9fa48("1016") ? false : stryMutAct_9fa48("1015") ? true : (stryCov_9fa48("1015", "1016", "1017"), (stryMutAct_9fa48("1019") ? this.seo !== null : stryMutAct_9fa48("1018") ? false : (stryCov_9fa48("1018", "1019"), this.seo === null)) || (stryMutAct_9fa48("1021") ? this.seo.description.trim().length !== 0 : stryMutAct_9fa48("1020") ? false : (stryCov_9fa48("1020", "1021"), (stryMutAct_9fa48("1022") ? this.seo.description.length : (stryCov_9fa48("1022"), this.seo.description.trim().length)) === 0)))) ? stryMutAct_9fa48("1023") ? "" : (stryCov_9fa48("1023"), 'seo description') : null])).filter(stryMutAct_9fa48("1024") ? () => undefined : (stryCov_9fa48("1024"), (requirement): requirement is string => stryMutAct_9fa48("1027") ? requirement === null : stryMutAct_9fa48("1026") ? false : stryMutAct_9fa48("1025") ? true : (stryCov_9fa48("1025", "1026", "1027"), requirement !== null))));
      if (stryMutAct_9fa48("1031") ? missing.length <= 0 : stryMutAct_9fa48("1030") ? missing.length >= 0 : stryMutAct_9fa48("1029") ? false : stryMutAct_9fa48("1028") ? true : (stryCov_9fa48("1028", "1029", "1030", "1031"), missing.length > 0)) {
        if (stryMutAct_9fa48("1032")) {
          {}
        } else {
          stryCov_9fa48("1032");
          throw new PublishRequirementsError(missing);
        }
      }
    }
  }
}