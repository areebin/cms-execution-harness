// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('bootstrap admin script', () => {
  it('refuses to run without explicit bootstrap credentials', () => {
    const scriptPath = resolve(process.cwd(), 'scripts/bootstrap-admin.mjs');
    const result = spawnSync(process.execPath, [scriptPath], {
      encoding: 'utf8',
      env: {
        ...process.env,
        CMS_BOOTSTRAP_ADMIN_EMAIL: '',
        CMS_BOOTSTRAP_ADMIN_NAME: '',
        CMS_BOOTSTRAP_ADMIN_PASSWORD: '',
        DATABASE_URL: ''
      }
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Bootstrap admin configuration is invalid');
  });
});
