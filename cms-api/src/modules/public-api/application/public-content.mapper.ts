import type { PublicContentDto } from './public-content.dto.js';
import type { PublicContentRecord } from './ports/out/public-content-repository.port.js';

export function toPublicContentDto(record: PublicContentRecord): PublicContentDto {
  return {
    id: record.id,
    type: record.type,
    slug: record.slug,
    title: record.title,
    body: record.body,
    seoTitle: record.seoTitle,
    seoDescription: record.seoDescription,
    publishedAt: record.publishedAt
  };
}
