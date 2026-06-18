import type { PublicContentType, PublicContentVisibilityCriteria } from './ports/out/public-content-repository.port.js';

export function currentPublishedVisibility(now: Date, type?: PublicContentType): PublicContentVisibilityCriteria {
  return {
    ...(type === undefined ? {} : { type }),
    status: 'published',
    publishedAtLte: now
  };
}
