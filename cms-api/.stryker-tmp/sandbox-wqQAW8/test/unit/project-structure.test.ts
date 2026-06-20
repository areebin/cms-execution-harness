// @ts-nocheck
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const modules = ['auth', 'users', 'content', 'media', 'audit', 'public-api', 'notifications'];

describe('backend foundation layout', () => {
  it('keeps module roots aligned to hexagonal architecture', () => {
    const root = process.cwd();
    const missing = modules.flatMap((moduleName) =>
      ['domain', 'application', 'adapters']
        .map((layer) => join(root, 'src', 'modules', moduleName, layer))
        .filter((path) => !existsSync(path))
    );

    expect(missing).toEqual([]);
  });
});
