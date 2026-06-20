import {
  ApiKeyVerificationError,
  type ApiKeyVerifier
} from '../../../../../shared/auth/api-key-verifier.port.js';

export { ApiKeyVerificationError } from '../../../../../shared/auth/api-key-verifier.port.js';

type ApiKeyVerifierDataSource = {
  apiKey: {
    findUnique(query: {
      where: { keyHash: string };
      select: { id: true; revokedAt: true };
    }): Promise<{ id: string; revokedAt: Date | null } | null>;
    updateMany(query: {
      where: { id: string; revokedAt: null };
      data: { lastUsedAt: Date };
    }): Promise<{ count: number }>;
  };
};

export class PrismaApiKeyVerifier implements ApiKeyVerifier {
  constructor(
    private readonly dataSource: ApiKeyVerifierDataSource,
    private readonly codec: { digest(token: string): string },
    private readonly clock: { now(): Date }
  ) {}

  async verify(apiKey: string): Promise<{ keyId: string }> {
    const record = await this.dataSource.apiKey.findUnique({
      where: { keyHash: this.codec.digest(apiKey) },
      select: { id: true, revokedAt: true }
    });
    if (record === null || record.revokedAt !== null) throw new ApiKeyVerificationError();

    const claimed = await this.dataSource.apiKey.updateMany({
      where: { id: record.id, revokedAt: null },
      data: { lastUsedAt: this.clock.now() }
    });
    if (claimed.count !== 1) throw new ApiKeyVerificationError();
    return { keyId: record.id };
  }
}
