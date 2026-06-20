import type {
  ApiKeyListRecord,
  ApiKeyRepository,
  PersistIssuedApiKeyInput,
  RevokeApiKeyInput
} from '../../../application/ports/out/api-key-dependencies.port.js';

type ApiKeyTransaction = {
  apiKey: {
    create(query: { data: {
      id: string; name: string; keyHash: string; keyPrefix: string;
      createdBy: string; createdAt: Date;
    } }): Promise<unknown>;
    updateMany(query: {
      where: { id: string; revokedAt: null };
      data: { revokedAt: Date };
    }): Promise<{ count: number }>;
  };
  auditEvent: {
    create(query: { data: {
      id: string; actorId: string; actorIp: string; action: string;
      targetType: string; targetId: string; summary: string; createdAt: Date;
    } }): Promise<unknown>;
  };
};

export interface PrismaApiKeyDataSource {
  apiKey: {
    findMany(query: {
      select: {
        id: true; name: true; keyPrefix: true; lastUsedAt: true; revokedAt: true; createdAt: true;
      };
      orderBy: { createdAt: 'desc' };
    }): Promise<Array<{
      id: string; name: string; keyPrefix: string; lastUsedAt: Date | null;
      revokedAt: Date | null; createdAt: Date;
    }>>;
  };
  $transaction<T>(work: (transaction: ApiKeyTransaction) => Promise<T>): Promise<T>;
}

export class PrismaApiKeyPersistence implements ApiKeyRepository {
  constructor(private readonly dataSource: PrismaApiKeyDataSource) {}

  async persistIssuedKey(input: PersistIssuedApiKeyInput): Promise<void> {
    await this.dataSource.$transaction(async (transaction) => {
      await transaction.apiKey.create({
        data: {
          id: input.key.id,
          name: input.key.name,
          keyHash: input.key.keyHash,
          keyPrefix: input.key.prefix,
          createdBy: input.key.createdBy,
          createdAt: input.key.createdAt
        }
      });
      await transaction.auditEvent.create({
        data: {
          id: input.audit.id,
          actorId: input.audit.actorId,
          actorIp: input.audit.actorIp,
          action: input.audit.action,
          targetType: input.audit.targetType,
          targetId: input.audit.targetId,
          summary: input.audit.summary,
          createdAt: input.audit.occurredAt
        }
      });
    });
  }

  async list(): Promise<ApiKeyListRecord[]> {
    const records = await this.dataSource.apiKey.findMany({
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        lastUsedAt: true,
        revokedAt: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
    return records.map((record) => ({
      id: record.id,
      name: record.name,
      prefix: record.keyPrefix,
      lastUsedAt: record.lastUsedAt,
      revokedAt: record.revokedAt,
      createdAt: record.createdAt
    }));
  }

  revoke(input: RevokeApiKeyInput): Promise<boolean> {
    return this.dataSource.$transaction(async (transaction) => {
      const claimed = await transaction.apiKey.updateMany({
        where: { id: input.keyId, revokedAt: null },
        data: { revokedAt: input.revokedAt }
      });
      if (claimed.count !== 1) return false;
      await transaction.auditEvent.create({
        data: {
          id: input.audit.id,
          actorId: input.audit.actorId,
          actorIp: input.audit.actorIp,
          action: input.audit.action,
          targetType: input.audit.targetType,
          targetId: input.audit.targetId,
          summary: input.audit.summary,
          createdAt: input.audit.occurredAt
        }
      });
      return true;
    });
  }
}
