import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import uygulama from './uygulama.json' with { type: 'json' };

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'tosbi-yayin', apply: 'build', enforce: 'pre',
    // Yayın paketinde geliştirme sunucusunun adresi ve hiçbir iOS sürümünün istemediği .woff yedekleri bulunmaz.
    transformIndexHtml: (h) => h.replace(' ws://127.0.0.1:*', ''),
    transform: (c, id) => (id.includes('@fontsource') && id.endsWith('.css') ? c.replace(/,\s*url\([^)]+\.woff\) format\('woff'\)/g, '') : null),
  }],
  define: { __SURUM__: JSON.stringify(uygulama.surum), __DERLEME__: JSON.stringify(String(uygulama.derleme)) },
  build: { target: 'safari16', outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  server: { port: 5199, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5198, strictPort: true, host: '127.0.0.1' },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
