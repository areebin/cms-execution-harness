/* global console, process */
// @ts-nocheck

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const specPath = resolve(process.cwd(), 'openapi/openapi.json');
const parseJson = /** @type {(text: string) => unknown} */ (JSON.parse);
/**
 * @typedef {object} OpenApiOperation
 * @property {string=} operationId
 * @property {unknown} [tags]
 * @property {Record<string, unknown>=} responses
 *
 * @typedef {object} OpenApiSpec
 * @property {string=} openapi
 * @property {{ title?: string, version?: string }=} info
 * @property {Record<string, Record<string, OpenApiOperation>>=} paths
 * @property {{ securitySchemes?: Record<string, unknown>, schemas?: Record<string, unknown> }=} components
 */
const spec = /** @type {OpenApiSpec} */ (parseJson(readFileSync(specPath, 'utf8')));
const errors = [];

if (spec.openapi !== '3.1.0') {
  errors.push('OpenAPI version must be 3.1.0.');
}

if (spec.info?.title !== 'CMS MVP API' || spec.info?.version !== '0.1.0') {
  errors.push('OpenAPI info.title/info.version must identify the CMS MVP API contract.');
}

const requiredPaths = [
  '/api/admin/auth/login',
  '/api/admin/content/{id}/publish',
  '/api/admin/media/presign',
  '/api/admin/audit',
  '/api/v1/articles',
  '/api/v1/articles/{slug}'
];

for (const path of requiredPaths) {
  if (!spec.paths?.[path]) {
    errors.push(`Missing required contract path: ${path}`);
  }
}

for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
  for (const [method, operation] of Object.entries(pathItem)) {
    if (!operation.operationId) {
      errors.push(`${method.toUpperCase()} ${path} is missing operationId.`);
    }

    if (!Array.isArray(operation.tags) || operation.tags.length === 0) {
      errors.push(`${method.toUpperCase()} ${path} is missing tags.`);
    }

    const responses = operation.responses;

    if (!responses || Object.keys(responses).length === 0) {
      errors.push(`${method.toUpperCase()} ${path} is missing responses.`);
    }
  }
}

if (!spec.components?.securitySchemes?.bearerAuth) {
  errors.push('Missing bearerAuth security scheme.');
}

if (!spec.components?.securitySchemes?.publicApiKey) {
  errors.push('Missing publicApiKey security scheme.');
}

if (!spec.components?.schemas?.AdminContentResponse) {
  errors.push('Missing AdminContentResponse schema.');
}

if (!spec.components?.schemas?.PublicContentResponse) {
  errors.push('Missing PublicContentResponse schema.');
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`OpenAPI contract check passed: ${specPath}`);
