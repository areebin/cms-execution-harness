export type ApiKeyActor = { id: string; role: string; status: string };

export type IssuedApiKey = {
  plainText: string;
  keyHash: string;
  prefix: string;
};

export type PersistIssuedApiKeyInput = {
  key: {
    id: string;
    name: string;
    keyHash: string;
    prefix: string;
    createdBy: string;
    createdAt: Date;
  };
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'api_key.created';
    targetType: 'api_key';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};

export type ApiKeyListRecord = {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
};

export type RevokeApiKeyInput = {
  keyId: string;
  revokedAt: Date;
  audit: {
    id: string;
    actorId: string;
    actorIp: string;
    action: 'api_key.revoked';
    targetType: 'api_key';
    targetId: string;
    summary: string;
    occurredAt: Date;
  };
};

export interface ApiKeyActorRepository {
  findById(id: string): Promise<ApiKeyActor | null>;
}

export interface ApiKeyAuthorizer {
  canManageApiKeys(role: string): boolean;
}

export interface ApiKeyCodec {
  generate(): IssuedApiKey;
  digest(token: string): string;
}

export interface ApiKeyClock {
  now(): Date;
}

export interface ApiKeyIdGenerator {
  next(): string;
}

export interface ApiKeyRepository {
  persistIssuedKey(input: PersistIssuedApiKeyInput): Promise<void>;
  list(): Promise<ApiKeyListRecord[]>;
  revoke(input: RevokeApiKeyInput): Promise<boolean>;
}
