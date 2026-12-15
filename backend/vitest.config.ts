import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    // Decorator metadata (TypeORM entities, Nest DI) needs the polyfill Nest normally imports.
    setupFiles: ['reflect-metadata'],
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    // e2e tests share one database, so test files run one after another.
    fileParallelism: false,
    env: {
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ?? 'postgres://zentask:zentask@127.0.0.1:55432/zentask_test',
    },
  },
});
