import { createHash, randomBytes } from 'node:crypto';

import type {
  IssuedRefreshToken,
  RefreshTokenCodec
} from '../../../application/ports/out/refresh-token-repository.port.js';

export class CryptoRefreshTokenCodec implements RefreshTokenCodec {
  generate(): IssuedRefreshToken {
    const plainText = randomBytes(32).toString('hex');
    return { plainText, tokenHash: this.digest(plainText) };
  }

  digest(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
