export interface ApiKeyVerifier {
  verify(apiKey: string): Promise<{ keyId: string }>;
}

export class ApiKeyVerificationError extends Error {
  constructor() {
    super('API key is invalid');
    this.name = 'ApiKeyVerificationError';
  }
}
