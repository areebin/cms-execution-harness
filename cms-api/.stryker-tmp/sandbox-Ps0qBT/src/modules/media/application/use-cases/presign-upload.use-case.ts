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
const maxUploadSizeBytes = stryMutAct_9fa48("1122") ? 20 * 1024 / 1024 : (stryCov_9fa48("1122"), (stryMutAct_9fa48("1123") ? 20 / 1024 : (stryCov_9fa48("1123"), 20 * 1024)) * 1024);
const presignTtlMs = stryMutAct_9fa48("1124") ? 15 * 60 / 1000 : (stryCov_9fa48("1124"), (stryMutAct_9fa48("1125") ? 15 / 60 : (stryCov_9fa48("1125"), 15 * 60)) * 1000);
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
    if (stryMutAct_9fa48("1126")) {
      {}
    } else {
      stryCov_9fa48("1126");
      super(stryMutAct_9fa48("1127") ? `` : (stryCov_9fa48("1127"), `Unsupported media type: ${mimeType}`));
      this.name = stryMutAct_9fa48("1128") ? "" : (stryCov_9fa48("1128"), 'UnsupportedMediaTypeError');
    }
  }
}
export class MediaFileTooLargeError extends Error {
  constructor(sizeBytes: number) {
    if (stryMutAct_9fa48("1129")) {
      {}
    } else {
      stryCov_9fa48("1129");
      super(stryMutAct_9fa48("1130") ? `` : (stryCov_9fa48("1130"), `Media file is too large: ${sizeBytes} bytes`));
      this.name = stryMutAct_9fa48("1131") ? "" : (stryCov_9fa48("1131"), 'MediaFileTooLargeError');
    }
  }
}
export class MediaMetadataValidationError extends Error {
  constructor(message: string) {
    if (stryMutAct_9fa48("1132")) {
      {}
    } else {
      stryCov_9fa48("1132");
      super(message);
      this.name = stryMutAct_9fa48("1133") ? "" : (stryCov_9fa48("1133"), 'MediaMetadataValidationError');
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
    if (stryMutAct_9fa48("1134")) {
      {}
    } else {
      stryCov_9fa48("1134");
      const filename = normalizeFilename(command.filename);
      const expectedExtension = allowedExtensionsByMimeType[command.mimeType as keyof typeof allowedExtensionsByMimeType];
      if (stryMutAct_9fa48("1137") ? false : stryMutAct_9fa48("1136") ? true : stryMutAct_9fa48("1135") ? expectedExtension : (stryCov_9fa48("1135", "1136", "1137"), !expectedExtension)) {
        if (stryMutAct_9fa48("1138")) {
          {}
        } else {
          stryCov_9fa48("1138");
          throw new UnsupportedMediaTypeError(command.mimeType);
        }
      }
      if (stryMutAct_9fa48("1142") ? command.sizeBytes <= maxUploadSizeBytes : stryMutAct_9fa48("1141") ? command.sizeBytes >= maxUploadSizeBytes : stryMutAct_9fa48("1140") ? false : stryMutAct_9fa48("1139") ? true : (stryCov_9fa48("1139", "1140", "1141", "1142"), command.sizeBytes > maxUploadSizeBytes)) {
        if (stryMutAct_9fa48("1143")) {
          {}
        } else {
          stryCov_9fa48("1143");
          throw new MediaFileTooLargeError(command.sizeBytes);
        }
      }
      if (stryMutAct_9fa48("1146") ? false : stryMutAct_9fa48("1145") ? true : stryMutAct_9fa48("1144") ? filenameHasExpectedExtension(filename, expectedExtension, command.mimeType) : (stryCov_9fa48("1144", "1145", "1146"), !filenameHasExpectedExtension(filename, expectedExtension, command.mimeType))) {
        if (stryMutAct_9fa48("1147")) {
          {}
        } else {
          stryCov_9fa48("1147");
          throw new MediaMetadataValidationError(stryMutAct_9fa48("1148") ? `` : (stryCov_9fa48("1148"), `Filename extension does not match ${command.mimeType}`));
        }
      }
      const uploadId = this.dependencies.ids.nextId();
      const storageKey = stryMutAct_9fa48("1149") ? `` : (stryCov_9fa48("1149"), `uploads/${uploadId}/${filename}`);
      const expiresAt = new Date(stryMutAct_9fa48("1150") ? this.dependencies.clock.now().getTime() - presignTtlMs : (stryCov_9fa48("1150"), this.dependencies.clock.now().getTime() + presignTtlMs));
      const presigned = await this.dependencies.storage.createPresignedUpload(stryMutAct_9fa48("1151") ? {} : (stryCov_9fa48("1151"), {
        storageKey,
        mimeType: command.mimeType,
        sizeBytes: command.sizeBytes,
        expiresAt
      }));
      await this.dependencies.repository.savePendingUpload(stryMutAct_9fa48("1152") ? {} : (stryCov_9fa48("1152"), {
        uploadId,
        storageKey,
        filename,
        mimeType: command.mimeType,
        sizeBytes: command.sizeBytes,
        uploadedBy: command.uploadedBy,
        expiresAt
      }));
      return stryMutAct_9fa48("1153") ? {} : (stryCov_9fa48("1153"), {
        uploadId,
        storageKey,
        uploadUrl: presigned.uploadUrl,
        expiresAt
      });
    }
  }
}
function normalizeFilename(filename: string): string {
  if (stryMutAct_9fa48("1154")) {
    {}
  } else {
    stryCov_9fa48("1154");
    const normalized = stryMutAct_9fa48("1156") ? filename.toLowerCase() : stryMutAct_9fa48("1155") ? filename.trim().toUpperCase() : (stryCov_9fa48("1155", "1156"), filename.trim().toLowerCase());
    if (stryMutAct_9fa48("1159") ? (normalized.length === 0 || normalized.includes('/')) && normalized.includes('\\') : stryMutAct_9fa48("1158") ? false : stryMutAct_9fa48("1157") ? true : (stryCov_9fa48("1157", "1158", "1159"), (stryMutAct_9fa48("1161") ? normalized.length === 0 && normalized.includes('/') : stryMutAct_9fa48("1160") ? false : (stryCov_9fa48("1160", "1161"), (stryMutAct_9fa48("1163") ? normalized.length !== 0 : stryMutAct_9fa48("1162") ? false : (stryCov_9fa48("1162", "1163"), normalized.length === 0)) || normalized.includes(stryMutAct_9fa48("1164") ? "" : (stryCov_9fa48("1164"), '/')))) || normalized.includes(stryMutAct_9fa48("1165") ? "" : (stryCov_9fa48("1165"), '\\')))) {
      if (stryMutAct_9fa48("1166")) {
        {}
      } else {
        stryCov_9fa48("1166");
        throw new MediaMetadataValidationError(stryMutAct_9fa48("1167") ? "" : (stryCov_9fa48("1167"), 'Filename must be a plain file name'));
      }
    }
    return normalized;
  }
}
function filenameHasExpectedExtension(filename: string, expectedExtension: string, mimeType: string): boolean {
  if (stryMutAct_9fa48("1168")) {
    {}
  } else {
    stryCov_9fa48("1168");
    if (stryMutAct_9fa48("1171") ? mimeType !== 'image/jpeg' : stryMutAct_9fa48("1170") ? false : stryMutAct_9fa48("1169") ? true : (stryCov_9fa48("1169", "1170", "1171"), mimeType === (stryMutAct_9fa48("1172") ? "" : (stryCov_9fa48("1172"), 'image/jpeg')))) {
      if (stryMutAct_9fa48("1173")) {
        {}
      } else {
        stryCov_9fa48("1173");
        return stryMutAct_9fa48("1176") ? filename.endsWith('.jpg') && filename.endsWith('.jpeg') : stryMutAct_9fa48("1175") ? false : stryMutAct_9fa48("1174") ? true : (stryCov_9fa48("1174", "1175", "1176"), (stryMutAct_9fa48("1177") ? filename.startsWith('.jpg') : (stryCov_9fa48("1177"), filename.endsWith(stryMutAct_9fa48("1178") ? "" : (stryCov_9fa48("1178"), '.jpg')))) || (stryMutAct_9fa48("1179") ? filename.startsWith('.jpeg') : (stryCov_9fa48("1179"), filename.endsWith(stryMutAct_9fa48("1180") ? "" : (stryCov_9fa48("1180"), '.jpeg')))));
      }
    }
    return stryMutAct_9fa48("1181") ? filename.startsWith(`.${expectedExtension}`) : (stryCov_9fa48("1181"), filename.endsWith(stryMutAct_9fa48("1182") ? `` : (stryCov_9fa48("1182"), `.${expectedExtension}`)));
  }
}