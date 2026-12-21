import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import uygulama from './uygulama.json' with { type: 'json' };

export default defineConfig({
  base: './',
  plugins: [react()],
  define: { __SURUM__: JSON.stringify(uygulama.surum), __DERLEME__: JSON.stringify(String(uygulama.derleme)) },
  build: { target: 'safari16', outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  server: { port: 5199, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5198, strictPort: true, host: '127.0.0.1' },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
