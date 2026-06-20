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
export type MediaUploadedEvent = {
  type: 'MediaUploaded';
  mediaId: string;
  occurredAt: Date;
};
export type MediaDomainEvent = MediaUploadedEvent;
export type CreateMediaItemInput = {
  id: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: Date;
  altText?: string;
  caption?: string;
};
export class MediaItem {
  private readonly events: MediaDomainEvent[] = stryMutAct_9fa48("1082") ? ["Stryker was here"] : (stryCov_9fa48("1082"), []);
  private constructor(public readonly id: string, public readonly storageKey: string, public readonly filename: string, public readonly mimeType: string, public readonly sizeBytes: number, public readonly uploadedBy: string, public readonly uploadedAt: Date, public readonly altText: string, public readonly caption: string) {}
  static finalize(input: CreateMediaItemInput): MediaItem {
    if (stryMutAct_9fa48("1083")) {
      {}
    } else {
      stryCov_9fa48("1083");
      const media = new MediaItem(input.id, input.storageKey, input.filename, input.mimeType, input.sizeBytes, input.uploadedBy, input.uploadedAt, stryMutAct_9fa48("1084") ? input.altText?.trim() && '' : (stryCov_9fa48("1084"), (stryMutAct_9fa48("1086") ? input.altText.trim() : stryMutAct_9fa48("1085") ? input.altText : (stryCov_9fa48("1085", "1086"), input.altText?.trim())) ?? (stryMutAct_9fa48("1087") ? "Stryker was here!" : (stryCov_9fa48("1087"), ''))), stryMutAct_9fa48("1088") ? input.caption?.trim() && '' : (stryCov_9fa48("1088"), (stryMutAct_9fa48("1090") ? input.caption.trim() : stryMutAct_9fa48("1089") ? input.caption : (stryCov_9fa48("1089", "1090"), input.caption?.trim())) ?? (stryMutAct_9fa48("1091") ? "Stryker was here!" : (stryCov_9fa48("1091"), ''))));
      media.events.push(stryMutAct_9fa48("1092") ? {} : (stryCov_9fa48("1092"), {
        type: stryMutAct_9fa48("1093") ? "" : (stryCov_9fa48("1093"), 'MediaUploaded'),
        mediaId: media.id,
        occurredAt: media.uploadedAt
      }));
      return media;
    }
  }
  pullDomainEvents(): MediaDomainEvent[] {
    if (stryMutAct_9fa48("1094")) {
      {}
    } else {
      stryCov_9fa48("1094");
      return this.events.splice(0);
    }
  }
}