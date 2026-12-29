import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 화면과 API를 같은 주소로 써서 로그인 쿠키가 그대로 동작합니다.
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
  test: {
    environment: 'jsdom',
    env: { VITE_GOOGLE_CLIENT_ID: '' },
  },
});
