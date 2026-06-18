import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('generated frontend API contract', () => {
  const generatedPath = resolve(process.cwd(), 'src/shared/api/generated/openapi-contract.ts');
  const sourcePath = resolve(process.cwd(), '../cms-api/openapi/openapi.json');

  it('commits generated FE contract types from the checked backend OpenAPI spec', () => {
    expect(existsSync(sourcePath)).toBe(true);
    expect(existsSync(generatedPath)).toBe(true);

    const generated = readFileSync(generatedPath, 'utf8');

    expect(generated).toContain('This file is generated');
    expect(generated).toContain('export type ApiPath');
    expect(generated).toContain('/api/admin/auth/login');
    expect(generated).toContain('/api/v1/articles/{slug}');
  });
});
