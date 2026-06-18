/* global console, process */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const checkMode = process.argv.includes('--check');
const sourcePath = resolve(process.cwd(), '../cms-api/openapi/openapi.json');
const targetPath = resolve(process.cwd(), 'src/shared/api/generated/openapi-contract.ts');
const parseJson = /** @type {(text: string) => unknown} */ (JSON.parse);
const spec = parseJson(readFileSync(sourcePath, 'utf8'));
const generated = `// This file is generated from ../../../../cms-api/openapi/openapi.json.\n// Do not edit by hand. Run pnpm run api:generate from cms-web.\n\nexport const openApiContract = ${stableStringify(spec, 0)} as const;\n\nexport type OpenApiContract = typeof openApiContract;\nexport type ApiPath = keyof OpenApiContract['paths'];\nexport type ApiComponents = OpenApiContract['components'];\nexport type ApiSchemas = ApiComponents['schemas'];\nexport type ApiOperation<\n  Path extends ApiPath,\n  Method extends keyof OpenApiContract['paths'][Path]\n> = OpenApiContract['paths'][Path][Method];\n`;

if (checkMode) {
  if (!existsSync(targetPath)) {
    console.error(`Generated OpenAPI contract is missing: ${targetPath}`);
    process.exit(1);
  }

  const current = readFileSync(targetPath, 'utf8');

  if (current !== generated) {
    console.error('Generated OpenAPI contract is stale. Run pnpm run api:generate from cms-web.');
    process.exit(1);
  }

  console.log(`Generated OpenAPI contract is current: ${targetPath}`);
} else {
  mkdirSync(dirname(targetPath), { recursive: true });
  writeFileSync(targetPath, generated);
  console.log(`Generated OpenAPI contract types: ${targetPath}`);
}

/**
 * @param {unknown} value
 * @param {number} depth
 * @returns {string}
 */
function stableStringify(value, depth) {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '[]';
    }

    return `[\n${value.map((item) => `${indent(depth + 1)}${stableStringify(item, depth + 1)}`).join(',\n')}\n${indent(depth)}]`;
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value).sort(([left], [right]) =>
      left.localeCompare(right),
    );

    if (entries.length === 0) {
      return '{}';
    }

    return `{\n${entries
      .map(([key, item]) => `${indent(depth + 1)}${JSON.stringify(key)}: ${stableStringify(item, depth + 1)}`)
      .join(',\n')}\n${indent(depth)}}`;
  }

  return JSON.stringify(value);
}

/**
 * @param {number} depth
 * @returns {string}
 */
function indent(depth) {
  return '  '.repeat(depth);
}
