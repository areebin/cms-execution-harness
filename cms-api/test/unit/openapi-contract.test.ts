import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('OpenAPI contract', () => {
  const openApiPath = resolve(process.cwd(), 'openapi/openapi.json');

  it('publishes a checked OpenAPI 3.1 contract for admin and public APIs', () => {
    expect(existsSync(openApiPath)).toBe(true);

    const spec = JSON.parse(readFileSync(openApiPath, 'utf8')) as {
      openapi?: string;
      info?: { title?: string; version?: string };
      paths?: Record<string, unknown>;
      components?: { securitySchemes?: Record<string, unknown>; schemas?: Record<string, unknown> };
    };

    expect(spec.openapi).toBe('3.1.0');
    expect(spec.info).toMatchObject({ title: 'CMS MVP API', version: '0.1.0' });
    expect(spec.paths).toHaveProperty('/api/admin/auth/login');
    expect(spec.paths).toHaveProperty('/api/admin/auth/refresh');
    expect(spec.paths).toHaveProperty('/api/admin/auth/logout');
    expect(spec.paths).toHaveProperty(
      ['/api/admin/content', 'post', 'operationId'],
      'createAdminContent'
    );
    expect(spec.paths).toHaveProperty(
      ['/api/admin/content/{id}', 'patch', 'operationId'],
      'updateAdminContent'
    );
    expect(spec.paths).toHaveProperty(
      ['/api/admin/content/{id}/submit', 'post', 'operationId'],
      'submitAdminContent'
    );
    expect(spec.paths).toHaveProperty(
      ['/api/admin/content/{id}/publish', 'post', 'responses', '200', 'content', 'application/json', 'schema', '$ref'],
      '#/components/schemas/PublishContentResponse'
    );
    expect(spec.paths).toHaveProperty('/api/admin/media/presign');
    expect(spec.paths).toHaveProperty(
      ['/api/admin/media', 'post', 'operationId'],
      'finalizeMediaUpload'
    );
    expect(spec.paths).toHaveProperty(['/api/admin/media', 'get', 'operationId'], 'listMedia');
    expect(spec.paths).toHaveProperty(['/api/admin/media/{id}', 'patch', 'operationId'], 'updateMedia');
    expect(spec.paths).toHaveProperty(['/api/admin/media/{id}', 'delete', 'operationId'], 'deleteMedia');
    expect(spec.paths).toHaveProperty(['/api/v1/media/{id}', 'get', 'operationId'], 'getPublicMedia');
    expect(spec.paths).toHaveProperty(
      ['/api/admin/api-keys', 'post', 'operationId'],
      'issueAdminApiKey'
    );
    expect(spec.paths).toHaveProperty(
      ['/api/admin/api-keys', 'get', 'operationId'],
      'listAdminApiKeys'
    );
    expect(spec.paths).toHaveProperty(
      ['/api/admin/api-keys/{id}', 'delete', 'operationId'],
      'revokeAdminApiKey'
    );
    expect(spec.paths).toHaveProperty('/api/admin/audit');
    expect(spec.paths).toHaveProperty('/api/v1/articles');
    expect(spec.paths).toHaveProperty('/api/v1/articles/{slug}');
    expect(spec.paths).toHaveProperty('/api/v1/pages');
    expect(spec.paths).toHaveProperty('/api/v1/pages/{slug}');
    expect(spec.components?.securitySchemes).toHaveProperty('bearerAuth');
    expect(spec.components?.securitySchemes).toHaveProperty('publicApiKey');
    expect(spec.components?.schemas).toHaveProperty('AdminContentResponse');
    expect(spec.components?.schemas).toHaveProperty('PublishContentResponse');
    expect(spec.components?.schemas).toHaveProperty('IssueApiKeyResponse');
    expect(spec.components?.schemas).toHaveProperty(
      ['UpdateDraftRequest', 'properties', 'seoTitle', 'maxLength'],
      70
    );
    expect(spec.components?.schemas).toHaveProperty(
      ['UpdateDraftRequest', 'properties', 'seoDescription', 'maxLength'],
      160
    );
    expect(spec.components?.schemas).toHaveProperty('PublicContentResponse');
    expect(spec.components?.schemas).toHaveProperty(
      ['PublicContentResponse', 'properties', 'id', 'format'],
      'uuid'
    );
  });
});
