import { defineConfig } from '@playwright/test';

/**
 * E2E gegen den echten lokalen Stack (PostgreSQL im Container, Migration, Server mit gebautem Frontend).
 * Vorher: `pnpm --filter @listrix/web build` (übernimmt `pnpm e2e`).
 */
export default defineConfig({
  testDir: '.',
  globalSetup: './global-setup.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    locale: 'de-DE',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  outputDir: '../.tsbuild/e2e-results',
});
