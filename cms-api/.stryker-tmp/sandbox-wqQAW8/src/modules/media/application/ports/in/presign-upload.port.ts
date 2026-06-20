// @ts-nocheck
export type PresignUploadCommand = {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
};
export type PresignUploadResult = {
  uploadId: string;
  storageKey: string;
  uploadUrl: string;
  expiresAt: Date;
};
export interface PresignUpload {
  execute(command: PresignUploadCommand): Promise<PresignUploadResult>;
}