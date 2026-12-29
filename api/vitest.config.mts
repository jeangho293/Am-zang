import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts', 'test/**/*.e2e.ts'],
    globalSetup: ['test/global-setup.ts'],
    setupFiles: ['reflect-metadata'],
    // DB 테스트 파일들이 같은 표를 비우므로 파일은 차례로 실행합니다.
    fileParallelism: false,
    // 개발용 api/.env 대신 항상 이 값을 씁니다. 다른 DB를 쓰려면 TEST_DB_* 를 지정하세요.
    env: {
      DB_HOST: process.env.TEST_DB_HOST ?? '127.0.0.1',
      DB_PORT: process.env.TEST_DB_PORT ?? '3307',
      DB_USERNAME: process.env.TEST_DB_USERNAME ?? 'root',
      DB_PASSWORD: process.env.TEST_DB_PASSWORD ?? 'root',
      DB_NAME: process.env.TEST_DB_NAME ?? 'climbing_test',
      GOOGLE_CLIENT_ID: 'test-client-id',
      JWT_SECRET: 'test-only-secret-test-only-secret',
      ADMIN_EMAILS: 'admin@example.com',
    },
  },
});
