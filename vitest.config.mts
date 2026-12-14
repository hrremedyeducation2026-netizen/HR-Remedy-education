import { defineConfig } from 'vitest/config';

/**
 * Unit tests (pure functions) and integration tests (Express API against an in-memory MongoDB replica set).
 * Integration files run one at a time; each uses its own database name.
 */
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    environment: 'node',
    globalSetup: ['tests/support/global-setup.ts'],
    setupFiles: ['tests/support/env.ts'],
    pool: 'forks',
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
