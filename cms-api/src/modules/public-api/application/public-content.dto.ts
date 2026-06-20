import type { PublicContentType } from './ports/out/public-content-repository.port.js';

export type PublicContentDto = {
  id: string;
  type: PublicContentType;
  slug: string;
  title: string;
  body: string;
  seo: { title: string; description: string };
  publishedAt: Date;
};
