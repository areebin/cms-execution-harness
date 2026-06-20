// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { SanitizeHtmlRichTextSanitizer } from '../../../src/modules/content/adapters/out/security/sanitize-html-rich-text.sanitizer.js';

describe('SanitizeHtmlRichTextSanitizer', () => {
  it('keeps supported editorial markup and strips executable content', () => {
    const sanitizer = new SanitizeHtmlRichTextSanitizer();

    expect(
      sanitizer.sanitize(
        '<h2>Heading</h2><p onclick="unsafe()"><strong>Safe</strong></p>' +
          '<script>alert(1)</script><a href="javascript:alert(1)">link</a>'
      )
    ).toBe('<h2>Heading</h2><p><strong>Safe</strong></p><a>link</a>');
  });

  it('allows safe links and media references without external script attributes', () => {
    const sanitizer = new SanitizeHtmlRichTextSanitizer();

    expect(
      sanitizer.sanitize(
        '<a href="https://example.test/page" target="_blank">Read</a>' +
          '<img src="/api/v1/media/image-1" alt="Example" onerror="unsafe()">'
      )
    ).toBe(
      '<a href="https://example.test/page" target="_blank" rel="noopener noreferrer">Read</a>' +
        '<img src="/api/v1/media/image-1" alt="Example" />'
    );
  });
});
