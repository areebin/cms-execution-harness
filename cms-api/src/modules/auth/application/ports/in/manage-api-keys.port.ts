import type { ApiKeyListRecord } from '../out/api-key-dependencies.port.js';

export interface ListApiKeys {
  execute(command: { actorId: string }): Promise<ApiKeyListRecord[]>;
}

export interface RevokeApiKey {
  execute(command: {
    actorId: string;
    actorIp: string;
    keyId: string;
  }): Promise<{ id: string; revokedAt: Date }>;
}
