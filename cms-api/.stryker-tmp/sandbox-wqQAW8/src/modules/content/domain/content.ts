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
    if (stryMutAct_9fa48("808")) {
      {}
    } else {
      stryCov_9fa48("808");
      super(stryMutAct_9fa48("809") ? `` : (stryCov_9fa48("809"), `Cannot transition content from ${from} to ${to}`));
      this.name = stryMutAct_9fa48("810") ? "" : (stryCov_9fa48("810"), 'InvalidContentTransitionError');
    }
  }
}
export class PublishRequirementsError extends Error {
  constructor(public readonly missingRequirements: readonly string[]) {
    super(stryMutAct_9fa48("811") ? `` : (stryCov_9fa48("811"), `Cannot publish content: missing ${missingRequirements.join(stryMutAct_9fa48("812") ? "" : (stryCov_9fa48("812"), ', '))}`));
    this.name = stryMutAct_9fa48("813") ? "" : (stryCov_9fa48("813"), 'PublishRequirementsError');
  }
}
export class ContentNotEditableError extends Error {
  constructor(status: ContentStatus) {
    if (stryMutAct_9fa48("814")) {
      {}
    } else {
      stryCov_9fa48("814");
      super(stryMutAct_9fa48("815") ? `` : (stryCov_9fa48("815"), `Content cannot be edited while ${status}`));
      this.name = stryMutAct_9fa48("816") ? "" : (stryCov_9fa48("816"), 'ContentNotEditableError');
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
  private readonly events: ContentDomainEvent[] = stryMutAct_9fa48("817") ? ["Stryker was here"] : (stryCov_9fa48("817"), []);
  private constructor(public readonly id: string, public readonly type: ContentType, public readonly authorId: string, private currentTitle: string, private currentSlug: Slug, private currentBody: RichTextBody | null, private currentSeo: SeoMetadata | null, private currentStatus: ContentStatus, private currentPublishedAt: Date | null) {}
  static createDraft(input: CreateDraftInput): Content {
    if (stryMutAct_9fa48("818")) {
      {}
    } else {
      stryCov_9fa48("818");
      const title = stryMutAct_9fa48("819") ? input.title : (stryCov_9fa48("819"), input.title.trim());
      if (stryMutAct_9fa48("822") ? title.length !== 0 : stryMutAct_9fa48("821") ? false : stryMutAct_9fa48("820") ? true : (stryCov_9fa48("820", "821", "822"), title.length === 0)) {
        if (stryMutAct_9fa48("823")) {
          {}
        } else {
          stryCov_9fa48("823");
          throw new Error(stryMutAct_9fa48("824") ? "" : (stryCov_9fa48("824"), 'Content title is required'));
        }
      }
      return new Content(input.id, input.type, input.authorId, title, stryMutAct_9fa48("825") ? input.slug && Slug.create(title) : (stryCov_9fa48("825"), input.slug ?? Slug.create(title)), stryMutAct_9fa48("826") ? input.body && null : (stryCov_9fa48("826"), input.body ?? null), stryMutAct_9fa48("827") ? input.seo && null : (stryCov_9fa48("827"), input.seo ?? null), ContentStatus.Draft, null);
    }
  }
  static rehydrate(input: RehydrateContentInput): Content {
    if (stryMutAct_9fa48("828")) {
      {}
    } else {
      stryCov_9fa48("828");
      return new Content(input.id, input.type, input.authorId, input.title, input.slug, input.body, input.seo, input.status, input.publishedAt);
    }
  }
  get title(): string {
    if (stryMutAct_9fa48("829")) {
      {}
    } else {
      stryCov_9fa48("829");
      return this.currentTitle;
    }
  }
  get slug(): Slug {
    if (stryMutAct_9fa48("830")) {
      {}
    } else {
      stryCov_9fa48("830");
      return this.currentSlug;
    }
  }
  get body(): RichTextBody | null {
    if (stryMutAct_9fa48("831")) {
      {}
    } else {
      stryCov_9fa48("831");
      return this.currentBody;
    }
  }
  get seo(): SeoMetadata | null {
    if (stryMutAct_9fa48("832")) {
      {}
    } else {
      stryCov_9fa48("832");
      return this.currentSeo;
    }
  }
  get status(): ContentStatus {
    if (stryMutAct_9fa48("833")) {
      {}
    } else {
      stryCov_9fa48("833");
      return this.currentStatus;
    }
  }
  get publishedAt(): Date | null {
    if (stryMutAct_9fa48("834")) {
      {}
    } else {
      stryCov_9fa48("834");
      return this.currentPublishedAt;
    }
  }
  editDraft(input: EditDraftInput): void {
    if (stryMutAct_9fa48("835")) {
      {}
    } else {
      stryCov_9fa48("835");
      if (stryMutAct_9fa48("838") ? this.currentStatus === ContentStatus.Draft : stryMutAct_9fa48("837") ? false : stryMutAct_9fa48("836") ? true : (stryCov_9fa48("836", "837", "838"), this.currentStatus !== ContentStatus.Draft)) {
        if (stryMutAct_9fa48("839")) {
          {}
        } else {
          stryCov_9fa48("839");
          throw new ContentNotEditableError(this.currentStatus);
        }
      }
      const title = stryMutAct_9fa48("840") ? input.title : (stryCov_9fa48("840"), input.title.trim());
      if (stryMutAct_9fa48("843") ? title.length !== 0 : stryMutAct_9fa48("842") ? false : stryMutAct_9fa48("841") ? true : (stryCov_9fa48("841", "842", "843"), title.length === 0)) {
        if (stryMutAct_9fa48("844")) {
          {}
        } else {
          stryCov_9fa48("844");
          throw new Error(stryMutAct_9fa48("845") ? "" : (stryCov_9fa48("845"), 'Content title is required'));
        }
      }
      this.currentTitle = title;
      this.currentSlug = input.slug;
      this.currentBody = input.body;
      this.currentSeo = input.seo;
    }
  }
  submitForReview(): void {
    if (stryMutAct_9fa48("846")) {
      {}
    } else {
      stryCov_9fa48("846");
      this.transitionTo(ContentStatus.InReview);
    }
  }
  publish(occurredAt: Date): void {
    if (stryMutAct_9fa48("847")) {
      {}
    } else {
      stryCov_9fa48("847");
      this.assertCanTransitionTo(ContentStatus.Published);
      this.assertPublishRequirementsMet();
      this.currentStatus = ContentStatus.Published;
      this.currentPublishedAt = occurredAt;
      this.events.push(stryMutAct_9fa48("848") ? {} : (stryCov_9fa48("848"), {
        type: stryMutAct_9fa48("849") ? "" : (stryCov_9fa48("849"), 'ContentPublished'),
        contentId: this.id,
        occurredAt
      }));
    }
  }
  unpublish(): void {
    if (stryMutAct_9fa48("850")) {
      {}
    } else {
      stryCov_9fa48("850");
      this.transitionTo(ContentStatus.Unpublished);
    }
  }
  archive(): void {
    if (stryMutAct_9fa48("851")) {
      {}
    } else {
      stryCov_9fa48("851");
      this.transitionTo(ContentStatus.Archived);
    }
  }
  pullDomainEvents(): ContentDomainEvent[] {
    if (stryMutAct_9fa48("852")) {
      {}
    } else {
      stryCov_9fa48("852");
      return this.events.splice(0);
    }
  }
  private transitionTo(nextStatus: ContentStatus): void {
    if (stryMutAct_9fa48("853")) {
      {}
    } else {
      stryCov_9fa48("853");
      this.assertCanTransitionTo(nextStatus);
      this.currentStatus = nextStatus;
    }
  }
  private assertCanTransitionTo(nextStatus: ContentStatus): void {
    if (stryMutAct_9fa48("854")) {
      {}
    } else {
      stryCov_9fa48("854");
      if (stryMutAct_9fa48("857") ? false : stryMutAct_9fa48("856") ? true : stryMutAct_9fa48("855") ? this.canTransitionTo(nextStatus) : (stryCov_9fa48("855", "856", "857"), !this.canTransitionTo(nextStatus))) {
        if (stryMutAct_9fa48("858")) {
          {}
        } else {
          stryCov_9fa48("858");
          throw new InvalidContentTransitionError(this.currentStatus, nextStatus);
        }
      }
    }
  }
  private canTransitionTo(nextStatus: ContentStatus): boolean {
    if (stryMutAct_9fa48("859")) {
      {}
    } else {
      stryCov_9fa48("859");
      return stryMutAct_9fa48("862") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published || this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished || this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Draft) && this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Archived : stryMutAct_9fa48("861") ? false : stryMutAct_9fa48("860") ? true : (stryCov_9fa48("860", "861", "862"), (stryMutAct_9fa48("864") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published || this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished) && this.currentStatus === ContentStatus.Unpublished && nextStatus === ContentStatus.Draft : stryMutAct_9fa48("863") ? false : (stryCov_9fa48("863", "864"), (stryMutAct_9fa48("866") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published) && this.currentStatus === ContentStatus.Published && nextStatus === ContentStatus.Unpublished : stryMutAct_9fa48("865") ? false : (stryCov_9fa48("865", "866"), (stryMutAct_9fa48("868") ? (this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview || this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft) && this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Published : stryMutAct_9fa48("867") ? false : (stryCov_9fa48("867", "868"), (stryMutAct_9fa48("870") ? this.currentStatus === ContentStatus.Draft && nextStatus === ContentStatus.InReview && this.currentStatus === ContentStatus.InReview && nextStatus === ContentStatus.Draft : stryMutAct_9fa48("869") ? false : (stryCov_9fa48("869", "870"), (stryMutAct_9fa48("872") ? this.currentStatus === ContentStatus.Draft || nextStatus === ContentStatus.InReview : stryMutAct_9fa48("871") ? false : (stryCov_9fa48("871", "872"), (stryMutAct_9fa48("874") ? this.currentStatus !== ContentStatus.Draft : stryMutAct_9fa48("873") ? true : (stryCov_9fa48("873", "874"), this.currentStatus === ContentStatus.Draft)) && (stryMutAct_9fa48("876") ? nextStatus !== ContentStatus.InReview : stryMutAct_9fa48("875") ? true : (stryCov_9fa48("875", "876"), nextStatus === ContentStatus.InReview)))) || (stryMutAct_9fa48("878") ? this.currentStatus === ContentStatus.InReview || nextStatus === ContentStatus.Draft : stryMutAct_9fa48("877") ? false : (stryCov_9fa48("877", "878"), (stryMutAct_9fa48("880") ? this.currentStatus !== ContentStatus.InReview : stryMutAct_9fa48("879") ? true : (stryCov_9fa48("879", "880"), this.currentStatus === ContentStatus.InReview)) && (stryMutAct_9fa48("882") ? nextStatus !== ContentStatus.Draft : stryMutAct_9fa48("881") ? true : (stryCov_9fa48("881", "882"), nextStatus === ContentStatus.Draft)))))) || (stryMutAct_9fa48("884") ? this.currentStatus === ContentStatus.InReview || nextStatus === ContentStatus.Published : stryMutAct_9fa48("883") ? false : (stryCov_9fa48("883", "884"), (stryMutAct_9fa48("886") ? this.currentStatus !== ContentStatus.InReview : stryMutAct_9fa48("885") ? true : (stryCov_9fa48("885", "886"), this.currentStatus === ContentStatus.InReview)) && (stryMutAct_9fa48("888") ? nextStatus !== ContentStatus.Published : stryMutAct_9fa48("887") ? true : (stryCov_9fa48("887", "888"), nextStatus === ContentStatus.Published)))))) || (stryMutAct_9fa48("890") ? this.currentStatus === ContentStatus.Published || nextStatus === ContentStatus.Unpublished : stryMutAct_9fa48("889") ? false : (stryCov_9fa48("889", "890"), (stryMutAct_9fa48("892") ? this.currentStatus !== ContentStatus.Published : stryMutAct_9fa48("891") ? true : (stryCov_9fa48("891", "892"), this.currentStatus === ContentStatus.Published)) && (stryMutAct_9fa48("894") ? nextStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("893") ? true : (stryCov_9fa48("893", "894"), nextStatus === ContentStatus.Unpublished)))))) || (stryMutAct_9fa48("896") ? this.currentStatus === ContentStatus.Unpublished || nextStatus === ContentStatus.Draft : stryMutAct_9fa48("895") ? false : (stryCov_9fa48("895", "896"), (stryMutAct_9fa48("898") ? this.currentStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("897") ? true : (stryCov_9fa48("897", "898"), this.currentStatus === ContentStatus.Unpublished)) && (stryMutAct_9fa48("900") ? nextStatus !== ContentStatus.Draft : stryMutAct_9fa48("899") ? true : (stryCov_9fa48("899", "900"), nextStatus === ContentStatus.Draft)))))) || (stryMutAct_9fa48("902") ? this.currentStatus === ContentStatus.Unpublished || nextStatus === ContentStatus.Archived : stryMutAct_9fa48("901") ? false : (stryCov_9fa48("901", "902"), (stryMutAct_9fa48("904") ? this.currentStatus !== ContentStatus.Unpublished : stryMutAct_9fa48("903") ? true : (stryCov_9fa48("903", "904"), this.currentStatus === ContentStatus.Unpublished)) && (stryMutAct_9fa48("906") ? nextStatus !== ContentStatus.Archived : stryMutAct_9fa48("905") ? true : (stryCov_9fa48("905", "906"), nextStatus === ContentStatus.Archived)))));
    }
  }
  private assertPublishRequirementsMet(): void {
    if (stryMutAct_9fa48("907")) {
      {}
    } else {
      stryCov_9fa48("907");
      const missing = stryMutAct_9fa48("908") ? [this.body === null ? 'body' : null, this.seo === null || this.seo.description.trim().length === 0 ? 'seo description' : null] : (stryCov_9fa48("908"), (stryMutAct_9fa48("909") ? [] : (stryCov_9fa48("909"), [(stryMutAct_9fa48("912") ? this.body !== null : stryMutAct_9fa48("911") ? false : stryMutAct_9fa48("910") ? true : (stryCov_9fa48("910", "911", "912"), this.body === null)) ? stryMutAct_9fa48("913") ? "" : (stryCov_9fa48("913"), 'body') : null, (stryMutAct_9fa48("916") ? this.seo === null && this.seo.description.trim().length === 0 : stryMutAct_9fa48("915") ? false : stryMutAct_9fa48("914") ? true : (stryCov_9fa48("914", "915", "916"), (stryMutAct_9fa48("918") ? this.seo !== null : stryMutAct_9fa48("917") ? false : (stryCov_9fa48("917", "918"), this.seo === null)) || (stryMutAct_9fa48("920") ? this.seo.description.trim().length !== 0 : stryMutAct_9fa48("919") ? false : (stryCov_9fa48("919", "920"), (stryMutAct_9fa48("921") ? this.seo.description.length : (stryCov_9fa48("921"), this.seo.description.trim().length)) === 0)))) ? stryMutAct_9fa48("922") ? "" : (stryCov_9fa48("922"), 'seo description') : null])).filter(stryMutAct_9fa48("923") ? () => undefined : (stryCov_9fa48("923"), (requirement): requirement is string => stryMutAct_9fa48("926") ? requirement === null : stryMutAct_9fa48("925") ? false : stryMutAct_9fa48("924") ? true : (stryCov_9fa48("924", "925", "926"), requirement !== null))));
      if (stryMutAct_9fa48("930") ? missing.length <= 0 : stryMutAct_9fa48("929") ? missing.length >= 0 : stryMutAct_9fa48("928") ? false : stryMutAct_9fa48("927") ? true : (stryCov_9fa48("927", "928", "929", "930"), missing.length > 0)) {
        if (stryMutAct_9fa48("931")) {
          {}
        } else {
          stryCov_9fa48("931");
          throw new PublishRequirementsError(missing);
        }
      }
    }
  }
}