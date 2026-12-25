import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { cspPlugin } from './csp.ts';

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('.', import.meta.url));
  const env = loadEnv(mode, root, ['VITE_', 'API_PROXY_TARGET']);
  const proxy = {
    '/api': { target: env.API_PROXY_TARGET || 'http://localhost:8080', changeOrigin: true },
  };

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react(), cspPlugin(env.VITE_API_BASE_URL ?? '')],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
    // 작은 파일을 data: 주소로 바꾸면 CSP에 막히므로 항상 파일로 만든다.
    build: { assetsInlineLimit: 0, sourcemap: false },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'eslint/**/*.test.js'],
      restoreMocks: true,
    },
  };
});
