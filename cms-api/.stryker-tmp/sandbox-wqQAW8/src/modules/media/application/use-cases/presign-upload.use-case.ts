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
import type { PresignUpload, PresignUploadCommand, PresignUploadResult } from '../ports/in/presign-upload.port.js';
import type { Clock, IdGenerator, MediaRepository, ObjectStorage } from '../ports/out/media-upload-dependencies.port.js';
const maxUploadSizeBytes = stryMutAct_9fa48("1021") ? 20 * 1024 / 1024 : (stryCov_9fa48("1021"), (stryMutAct_9fa48("1022") ? 20 / 1024 : (stryCov_9fa48("1022"), 20 * 1024)) * 1024);
const presignTtlMs = stryMutAct_9fa48("1023") ? 15 * 60 / 1000 : (stryCov_9fa48("1023"), (stryMutAct_9fa48("1024") ? 15 / 60 : (stryCov_9fa48("1024"), 15 * 60)) * 1000);
const allowedExtensionsByMimeType = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf'
} as const;
export class UnsupportedMediaTypeError extends Error {
  constructor(mimeType: string) {
    if (stryMutAct_9fa48("1025")) {
      {}
    } else {
      stryCov_9fa48("1025");
      super(stryMutAct_9fa48("1026") ? `` : (stryCov_9fa48("1026"), `Unsupported media type: ${mimeType}`));
      this.name = stryMutAct_9fa48("1027") ? "" : (stryCov_9fa48("1027"), 'UnsupportedMediaTypeError');
    }
  }
}
export class MediaFileTooLargeError extends Error {
  constructor(sizeBytes: number) {
    if (stryMutAct_9fa48("1028")) {
      {}
    } else {
      stryCov_9fa48("1028");
      super(stryMutAct_9fa48("1029") ? `` : (stryCov_9fa48("1029"), `Media file is too large: ${sizeBytes} bytes`));
      this.name = stryMutAct_9fa48("1030") ? "" : (stryCov_9fa48("1030"), 'MediaFileTooLargeError');
    }
  }
}
export class MediaMetadataValidationError extends Error {
  constructor(message: string) {
    if (stryMutAct_9fa48("1031")) {
      {}
    } else {
      stryCov_9fa48("1031");
      super(message);
      this.name = stryMutAct_9fa48("1032") ? "" : (stryCov_9fa48("1032"), 'MediaMetadataValidationError');
    }
  }
}
type PresignUploadDependencies = {
  storage: ObjectStorage;
  repository: MediaRepository;
  ids: IdGenerator;
  clock: Clock;
};
export class PresignUploadUseCase implements PresignUpload {
  constructor(private readonly dependencies: PresignUploadDependencies) {}
  async execute(command: PresignUploadCommand): Promise<PresignUploadResult> {
    if (stryMutAct_9fa48("1033")) {
      {}
    } else {
      stryCov_9fa48("1033");
      const filename = normalizeFilename(command.filename);
      const expectedExtension = allowedExtensionsByMimeType[command.mimeType as keyof typeof allowedExtensionsByMimeType];
      if (stryMutAct_9fa48("1036") ? false : stryMutAct_9fa48("1035") ? true : stryMutAct_9fa48("1034") ? expectedExtension : (stryCov_9fa48("1034", "1035", "1036"), !expectedExtension)) {
        if (stryMutAct_9fa48("1037")) {
          {}
        } else {
          stryCov_9fa48("1037");
          throw new UnsupportedMediaTypeError(command.mimeType);
        }
      }
      if (stryMutAct_9fa48("1041") ? command.sizeBytes <= maxUploadSizeBytes : stryMutAct_9fa48("1040") ? command.sizeBytes >= maxUploadSizeBytes : stryMutAct_9fa48("1039") ? false : stryMutAct_9fa48("1038") ? true : (stryCov_9fa48("1038", "1039", "1040", "1041"), command.sizeBytes > maxUploadSizeBytes)) {
        if (stryMutAct_9fa48("1042")) {
          {}
        } else {
          stryCov_9fa48("1042");
          throw new MediaFileTooLargeError(command.sizeBytes);
        }
      }
      if (stryMutAct_9fa48("1045") ? false : stryMutAct_9fa48("1044") ? true : stryMutAct_9fa48("1043") ? filenameHasExpectedExtension(filename, expectedExtension, command.mimeType) : (stryCov_9fa48("1043", "1044", "1045"), !filenameHasExpectedExtension(filename, expectedExtension, command.mimeType))) {
        if (stryMutAct_9fa48("1046")) {
          {}
        } else {
          stryCov_9fa48("1046");
          throw new MediaMetadataValidationError(stryMutAct_9fa48("1047") ? `` : (stryCov_9fa48("1047"), `Filename extension does not match ${command.mimeType}`));
        }
      }
      const uploadId = this.dependencies.ids.nextId();
      const storageKey = stryMutAct_9fa48("1048") ? `` : (stryCov_9fa48("1048"), `uploads/${uploadId}/${filename}`);
      const expiresAt = new Date(stryMutAct_9fa48("1049") ? this.dependencies.clock.now().getTime() - presignTtlMs : (stryCov_9fa48("1049"), this.dependencies.clock.now().getTime() + presignTtlMs));
      const presigned = await this.dependencies.storage.createPresignedUpload(stryMutAct_9fa48("1050") ? {} : (stryCov_9fa48("1050"), {
        storageKey,
        mimeType: command.mimeType,
        sizeBytes: command.sizeBytes,
        expiresAt
      }));
      await this.dependencies.repository.savePendingUpload(stryMutAct_9fa48("1051") ? {} : (stryCov_9fa48("1051"), {
        uploadId,
        storageKey,
        filename,
        mimeType: command.mimeType,
        sizeBytes: command.sizeBytes,
        uploadedBy: command.uploadedBy,
        expiresAt
      }));
      return stryMutAct_9fa48("1052") ? {} : (stryCov_9fa48("1052"), {
        uploadId,
        storageKey,
        uploadUrl: presigned.uploadUrl,
        expiresAt
      });
    }
  }
}
function normalizeFilename(filename: string): string {
  if (stryMutAct_9fa48("1053")) {
    {}
  } else {
    stryCov_9fa48("1053");
    const normalized = stryMutAct_9fa48("1055") ? filename.toLowerCase() : stryMutAct_9fa48("1054") ? filename.trim().toUpperCase() : (stryCov_9fa48("1054", "1055"), filename.trim().toLowerCase());
    if (stryMutAct_9fa48("1058") ? (normalized.length === 0 || normalized.includes('/')) && normalized.includes('\\') : stryMutAct_9fa48("1057") ? false : stryMutAct_9fa48("1056") ? true : (stryCov_9fa48("1056", "1057", "1058"), (stryMutAct_9fa48("1060") ? normalized.length === 0 && normalized.includes('/') : stryMutAct_9fa48("1059") ? false : (stryCov_9fa48("1059", "1060"), (stryMutAct_9fa48("1062") ? normalized.length !== 0 : stryMutAct_9fa48("1061") ? false : (stryCov_9fa48("1061", "1062"), normalized.length === 0)) || normalized.includes(stryMutAct_9fa48("1063") ? "" : (stryCov_9fa48("1063"), '/')))) || normalized.includes(stryMutAct_9fa48("1064") ? "" : (stryCov_9fa48("1064"), '\\')))) {
      if (stryMutAct_9fa48("1065")) {
        {}
      } else {
        stryCov_9fa48("1065");
        throw new MediaMetadataValidationError(stryMutAct_9fa48("1066") ? "" : (stryCov_9fa48("1066"), 'Filename must be a plain file name'));
      }
    }
    return normalized;
  }
}
function filenameHasExpectedExtension(filename: string, expectedExtension: string, mimeType: string): boolean {
  if (stryMutAct_9fa48("1067")) {
    {}
  } else {
    stryCov_9fa48("1067");
    if (stryMutAct_9fa48("1070") ? mimeType !== 'image/jpeg' : stryMutAct_9fa48("1069") ? false : stryMutAct_9fa48("1068") ? true : (stryCov_9fa48("1068", "1069", "1070"), mimeType === (stryMutAct_9fa48("1071") ? "" : (stryCov_9fa48("1071"), 'image/jpeg')))) {
      if (stryMutAct_9fa48("1072")) {
        {}
      } else {
        stryCov_9fa48("1072");
        return stryMutAct_9fa48("1075") ? filename.endsWith('.jpg') && filename.endsWith('.jpeg') : stryMutAct_9fa48("1074") ? false : stryMutAct_9fa48("1073") ? true : (stryCov_9fa48("1073", "1074", "1075"), (stryMutAct_9fa48("1076") ? filename.startsWith('.jpg') : (stryCov_9fa48("1076"), filename.endsWith(stryMutAct_9fa48("1077") ? "" : (stryCov_9fa48("1077"), '.jpg')))) || (stryMutAct_9fa48("1078") ? filename.startsWith('.jpeg') : (stryCov_9fa48("1078"), filename.endsWith(stryMutAct_9fa48("1079") ? "" : (stryCov_9fa48("1079"), '.jpeg')))));
      }
    }
    return stryMutAct_9fa48("1080") ? filename.startsWith(`.${expectedExtension}`) : (stryCov_9fa48("1080"), filename.endsWith(stryMutAct_9fa48("1081") ? `` : (stryCov_9fa48("1081"), `.${expectedExtension}`)));
  }
}