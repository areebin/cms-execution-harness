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
import { MediaItem } from '../../domain/media-item.js';
import type { FinalizeMedia, FinalizeMediaCommand, FinalizeMediaResult } from '../ports/in/finalize-media.port.js';
import type { Clock, IdGenerator, MediaRepository, ObjectStorage } from '../ports/out/media-upload-dependencies.port.js';
export class PendingUploadNotFoundError extends Error {
  constructor(uploadId: string) {
    if (stryMutAct_9fa48("1082")) {
      {}
    } else {
      stryCov_9fa48("1082");
      super(stryMutAct_9fa48("1083") ? `` : (stryCov_9fa48("1083"), `Pending upload not found: ${uploadId}`));
      this.name = stryMutAct_9fa48("1084") ? "" : (stryCov_9fa48("1084"), 'PendingUploadNotFoundError');
    }
  }
}
export class UploadedObjectNotFoundError extends Error {
  constructor(storageKey: string) {
    if (stryMutAct_9fa48("1085")) {
      {}
    } else {
      stryCov_9fa48("1085");
      super(stryMutAct_9fa48("1086") ? `` : (stryCov_9fa48("1086"), `Uploaded object not found: ${storageKey}`));
      this.name = stryMutAct_9fa48("1087") ? "" : (stryCov_9fa48("1087"), 'UploadedObjectNotFoundError');
    }
  }
}
export class UploadedObjectMismatchError extends Error {
  constructor(storageKey: string) {
    if (stryMutAct_9fa48("1088")) {
      {}
    } else {
      stryCov_9fa48("1088");
      super(stryMutAct_9fa48("1089") ? `` : (stryCov_9fa48("1089"), `Uploaded object metadata does not match pending upload: ${storageKey}`));
      this.name = stryMutAct_9fa48("1090") ? "" : (stryCov_9fa48("1090"), 'UploadedObjectMismatchError');
    }
  }
}
type FinalizeMediaDependencies = {
  storage: ObjectStorage;
  repository: MediaRepository;
  ids: IdGenerator;
  clock: Clock;
};
export class FinalizeMediaUseCase implements FinalizeMedia {
  constructor(private readonly dependencies: FinalizeMediaDependencies) {}
  async execute(command: FinalizeMediaCommand): Promise<FinalizeMediaResult> {
    if (stryMutAct_9fa48("1091")) {
      {}
    } else {
      stryCov_9fa48("1091");
      const pendingUpload = await this.dependencies.repository.findPendingUpload(command.uploadId);
      if (stryMutAct_9fa48("1094") ? false : stryMutAct_9fa48("1093") ? true : stryMutAct_9fa48("1092") ? pendingUpload : (stryCov_9fa48("1092", "1093", "1094"), !pendingUpload)) {
        if (stryMutAct_9fa48("1095")) {
          {}
        } else {
          stryCov_9fa48("1095");
          throw new PendingUploadNotFoundError(command.uploadId);
        }
      }
      const storedObject = await this.dependencies.storage.headObject(pendingUpload.storageKey);
      if (stryMutAct_9fa48("1098") ? false : stryMutAct_9fa48("1097") ? true : stryMutAct_9fa48("1096") ? storedObject : (stryCov_9fa48("1096", "1097", "1098"), !storedObject)) {
        if (stryMutAct_9fa48("1099")) {
          {}
        } else {
          stryCov_9fa48("1099");
          throw new UploadedObjectNotFoundError(pendingUpload.storageKey);
        }
      }
      if (stryMutAct_9fa48("1102") ? (storedObject.storageKey !== pendingUpload.storageKey || storedObject.mimeType !== pendingUpload.mimeType) && storedObject.sizeBytes !== pendingUpload.sizeBytes : stryMutAct_9fa48("1101") ? false : stryMutAct_9fa48("1100") ? true : (stryCov_9fa48("1100", "1101", "1102"), (stryMutAct_9fa48("1104") ? storedObject.storageKey !== pendingUpload.storageKey && storedObject.mimeType !== pendingUpload.mimeType : stryMutAct_9fa48("1103") ? false : (stryCov_9fa48("1103", "1104"), (stryMutAct_9fa48("1106") ? storedObject.storageKey === pendingUpload.storageKey : stryMutAct_9fa48("1105") ? false : (stryCov_9fa48("1105", "1106"), storedObject.storageKey !== pendingUpload.storageKey)) || (stryMutAct_9fa48("1108") ? storedObject.mimeType === pendingUpload.mimeType : stryMutAct_9fa48("1107") ? false : (stryCov_9fa48("1107", "1108"), storedObject.mimeType !== pendingUpload.mimeType)))) || (stryMutAct_9fa48("1110") ? storedObject.sizeBytes === pendingUpload.sizeBytes : stryMutAct_9fa48("1109") ? false : (stryCov_9fa48("1109", "1110"), storedObject.sizeBytes !== pendingUpload.sizeBytes)))) {
        if (stryMutAct_9fa48("1111")) {
          {}
        } else {
          stryCov_9fa48("1111");
          throw new UploadedObjectMismatchError(pendingUpload.storageKey);
        }
      }
      const media = MediaItem.finalize(stryMutAct_9fa48("1112") ? {} : (stryCov_9fa48("1112"), {
        id: this.dependencies.ids.nextId(),
        storageKey: pendingUpload.storageKey,
        filename: pendingUpload.filename,
        mimeType: pendingUpload.mimeType,
        sizeBytes: pendingUpload.sizeBytes,
        uploadedBy: pendingUpload.uploadedBy,
        uploadedAt: this.dependencies.clock.now(),
        ...((stryMutAct_9fa48("1115") ? command.altText !== undefined : stryMutAct_9fa48("1114") ? false : stryMutAct_9fa48("1113") ? true : (stryCov_9fa48("1113", "1114", "1115"), command.altText === undefined)) ? {} : stryMutAct_9fa48("1116") ? {} : (stryCov_9fa48("1116"), {
          altText: command.altText
        })),
        ...((stryMutAct_9fa48("1119") ? command.caption !== undefined : stryMutAct_9fa48("1118") ? false : stryMutAct_9fa48("1117") ? true : (stryCov_9fa48("1117", "1118", "1119"), command.caption === undefined)) ? {} : stryMutAct_9fa48("1120") ? {} : (stryCov_9fa48("1120"), {
          caption: command.caption
        }))
      }));
      await this.dependencies.repository.saveMediaItem(media);
      return stryMutAct_9fa48("1121") ? {} : (stryCov_9fa48("1121"), {
        mediaId: media.id,
        storageKey: media.storageKey,
        filename: media.filename,
        mimeType: media.mimeType,
        sizeBytes: media.sizeBytes,
        uploadedBy: media.uploadedBy,
        uploadedAt: media.uploadedAt
      });
    }
  }
}