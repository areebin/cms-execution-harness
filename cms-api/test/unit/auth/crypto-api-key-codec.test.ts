import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { CryptoApiKeyCodec } from '../../../src/modules/auth/adapters/out/security/crypto-api-key-codec.js';

describe('CryptoApiKeyCodec', () => {
  it('issues a prefixed high-entropy key and stores a deterministic digest', () => {
    const codec = new CryptoApiKeyCodec();
    const issued = codec.generate();

    expect(issued.plainText).toMatch(/^cms_live_[A-Za-z0-9_-]{43}$/u);
    expect(issued.prefix).toBe(issued.plainText.slice(0, 12));
    expect(issued.keyHash).toBe(createHash('sha256').update(issued.plainText).digest('hex'));
    expect(codec.digest(issued.plainText)).toBe(issued.keyHash);
  });
});
