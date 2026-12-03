import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: '@listrix/server',
    globalSetup: ['./test/setup/pg.ts'],
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
