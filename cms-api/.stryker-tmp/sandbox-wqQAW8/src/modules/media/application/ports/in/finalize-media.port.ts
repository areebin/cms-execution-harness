// @ts-nocheck
export type FinalizeMediaCommand = {
  uploadId: string;
  altText?: string;
  caption?: string;
};
export type FinalizeMediaResult = {
  mediaId: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: Date;
};
export interface FinalizeMedia {
  execute(command: FinalizeMediaCommand): Promise<FinalizeMediaResult>;
}