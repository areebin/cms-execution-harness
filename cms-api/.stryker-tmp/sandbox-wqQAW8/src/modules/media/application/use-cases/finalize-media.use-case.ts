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
    if (stryMutAct_9fa48("981")) {
      {}
    } else {
      stryCov_9fa48("981");
      super(stryMutAct_9fa48("982") ? `` : (stryCov_9fa48("982"), `Pending upload not found: ${uploadId}`));
      this.name = stryMutAct_9fa48("983") ? "" : (stryCov_9fa48("983"), 'PendingUploadNotFoundError');
    }
  }
}
export class UploadedObjectNotFoundError extends Error {
  constructor(storageKey: string) {
    if (stryMutAct_9fa48("984")) {
      {}
    } else {
      stryCov_9fa48("984");
      super(stryMutAct_9fa48("985") ? `` : (stryCov_9fa48("985"), `Uploaded object not found: ${storageKey}`));
      this.name = stryMutAct_9fa48("986") ? "" : (stryCov_9fa48("986"), 'UploadedObjectNotFoundError');
    }
  }
}
export class UploadedObjectMismatchError extends Error {
  constructor(storageKey: string) {
    if (stryMutAct_9fa48("987")) {
      {}
    } else {
      stryCov_9fa48("987");
      super(stryMutAct_9fa48("988") ? `` : (stryCov_9fa48("988"), `Uploaded object metadata does not match pending upload: ${storageKey}`));
      this.name = stryMutAct_9fa48("989") ? "" : (stryCov_9fa48("989"), 'UploadedObjectMismatchError');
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
    if (stryMutAct_9fa48("990")) {
      {}
    } else {
      stryCov_9fa48("990");
      const pendingUpload = await this.dependencies.repository.findPendingUpload(command.uploadId);
      if (stryMutAct_9fa48("993") ? false : stryMutAct_9fa48("992") ? true : stryMutAct_9fa48("991") ? pendingUpload : (stryCov_9fa48("991", "992", "993"), !pendingUpload)) {
        if (stryMutAct_9fa48("994")) {
          {}
        } else {
          stryCov_9fa48("994");
          throw new PendingUploadNotFoundError(command.uploadId);
        }
      }
      const storedObject = await this.dependencies.storage.headObject(pendingUpload.storageKey);
      if (stryMutAct_9fa48("997") ? false : stryMutAct_9fa48("996") ? true : stryMutAct_9fa48("995") ? storedObject : (stryCov_9fa48("995", "996", "997"), !storedObject)) {
        if (stryMutAct_9fa48("998")) {
          {}
        } else {
          stryCov_9fa48("998");
          throw new UploadedObjectNotFoundError(pendingUpload.storageKey);
        }
      }
      if (stryMutAct_9fa48("1001") ? (storedObject.storageKey !== pendingUpload.storageKey || storedObject.mimeType !== pendingUpload.mimeType) && storedObject.sizeBytes !== pendingUpload.sizeBytes : stryMutAct_9fa48("1000") ? false : stryMutAct_9fa48("999") ? true : (stryCov_9fa48("999", "1000", "1001"), (stryMutAct_9fa48("1003") ? storedObject.storageKey !== pendingUpload.storageKey && storedObject.mimeType !== pendingUpload.mimeType : stryMutAct_9fa48("1002") ? false : (stryCov_9fa48("1002", "1003"), (stryMutAct_9fa48("1005") ? storedObject.storageKey === pendingUpload.storageKey : stryMutAct_9fa48("1004") ? false : (stryCov_9fa48("1004", "1005"), storedObject.storageKey !== pendingUpload.storageKey)) || (stryMutAct_9fa48("1007") ? storedObject.mimeType === pendingUpload.mimeType : stryMutAct_9fa48("1006") ? false : (stryCov_9fa48("1006", "1007"), storedObject.mimeType !== pendingUpload.mimeType)))) || (stryMutAct_9fa48("1009") ? storedObject.sizeBytes === pendingUpload.sizeBytes : stryMutAct_9fa48("1008") ? false : (stryCov_9fa48("1008", "1009"), storedObject.sizeBytes !== pendingUpload.sizeBytes)))) {
        if (stryMutAct_9fa48("1010")) {
          {}
        } else {
          stryCov_9fa48("1010");
          throw new UploadedObjectMismatchError(pendingUpload.storageKey);
        }
      }
      const media = MediaItem.finalize(stryMutAct_9fa48("1011") ? {} : (stryCov_9fa48("1011"), {
        id: this.dependencies.ids.nextId(),
        storageKey: pendingUpload.storageKey,
        filename: pendingUpload.filename,
        mimeType: pendingUpload.mimeType,
        sizeBytes: pendingUpload.sizeBytes,
        uploadedBy: pendingUpload.uploadedBy,
        uploadedAt: this.dependencies.clock.now(),
        ...((stryMutAct_9fa48("1014") ? command.altText !== undefined : stryMutAct_9fa48("1013") ? false : stryMutAct_9fa48("1012") ? true : (stryCov_9fa48("1012", "1013", "1014"), command.altText === undefined)) ? {} : stryMutAct_9fa48("1015") ? {} : (stryCov_9fa48("1015"), {
          altText: command.altText
        })),
        ...((stryMutAct_9fa48("1018") ? command.caption !== undefined : stryMutAct_9fa48("1017") ? false : stryMutAct_9fa48("1016") ? true : (stryCov_9fa48("1016", "1017", "1018"), command.caption === undefined)) ? {} : stryMutAct_9fa48("1019") ? {} : (stryCov_9fa48("1019"), {
          caption: command.caption
        }))
      }));
      await this.dependencies.repository.saveMediaItem(media);
      return stryMutAct_9fa48("1020") ? {} : (stryCov_9fa48("1020"), {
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