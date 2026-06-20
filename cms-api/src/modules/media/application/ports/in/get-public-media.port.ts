export type PublicMediaVariant = { url: string; width: number; height: number };

export type PublicMedia = {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  altText: string;
  caption: string;
  url: string;
  variants: Record<string, PublicMediaVariant>;
};

export interface GetPublicMedia {
  execute(command: { mediaId: string }): Promise<PublicMedia>;
}
