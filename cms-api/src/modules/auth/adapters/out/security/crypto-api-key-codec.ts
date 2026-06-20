import { createHash, randomBytes } from 'node:crypto';

import type { ApiKeyCodec, IssuedApiKey } from '../../../application/ports/out/api-key-dependencies.port.js';

export class CryptoApiKeyCodec implements ApiKeyCodec {
  generate(): IssuedApiKey {
    const plainText = `cms_live_${randomBytes(32).toString('base64url')}`;
    return {
      plainText,
      keyHash: this.digest(plainText),
      prefix: plainText.slice(0, 12)
    };
  }

  digest(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
