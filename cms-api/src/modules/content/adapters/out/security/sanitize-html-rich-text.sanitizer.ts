import sanitizeHtml from 'sanitize-html';

import type { RichTextSanitizer } from '../../../application/ports/out/update-draft-dependencies.port.js';

const allowedTags = [
  'p',
  'br',
  'h2',
  'h3',
  'h4',
  'strong',
  'em',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
  'pre',
  'code',
  'img',
  'hr'
];

export class SanitizeHtmlRichTextSanitizer implements RichTextSanitizer {
  sanitize(body: string): string {
    return sanitizeHtml(body, {
      allowedTags,
      allowedSchemes: ['http', 'https', 'mailto'],
      allowProtocolRelative: false,
      transformTags: {
        a: (tagName, attributes) => ({
          tagName,
          attribs:
            attributes.target === '_blank'
              ? { ...attributes, rel: 'noopener noreferrer' }
              : attributes
        })
      },
      allowedAttributes: {
        a: ['href', 'target', 'rel'],
        img: ['src', 'alt', 'title']
      }
    });
  }
}
