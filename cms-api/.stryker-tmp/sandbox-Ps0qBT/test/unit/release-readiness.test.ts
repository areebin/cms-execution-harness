// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('release readiness evidence', () => {
  const validatorPath = resolve(process.cwd(), 'scripts/validate-release-evidence.mjs');

  it('rejects evidence that omits required release sections', () => {
    const incompleteEvidencePath = resolve(
      process.cwd(),
      'test/fixtures/release-evidence-incomplete.md'
    );
    const result = spawnSync(process.execPath, [validatorPath, incompleteEvidencePath], {
      encoding: 'utf8'
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Missing required section: Gate Evidence');
  });

  it('accepts the repository release-readiness template', () => {
    const templatePath = resolve(process.cwd(), '../release/RELEASE-READINESS.md');
    const result = spawnSync(process.execPath, [validatorPath, templatePath], {
      encoding: 'utf8'
    });

    expect(result.status).toBe(0);
  });
});
