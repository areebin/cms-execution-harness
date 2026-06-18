import { defineConfig } from '@playwright/test';

const e2ePort = process.env.E2E_PORT ?? '3100';
const e2eBaseUrl = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: './test/e2e',
  use: {
    baseURL: e2eBaseUrl
  }
});
