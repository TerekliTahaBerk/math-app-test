import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 6,
  timeout: 90_000,
  expect: { timeout: 4_000 },
  reporter: [['line']],
  outputDir: 'test-results',
  use: { baseURL: 'http://127.0.0.1:5198/', browserName: 'chromium', viewport: { width: 402, height: 874 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: 'tr-TR', actionTimeout: 4_000, trace: 'retain-on-failure' },
  webServer: { command: 'npm run build:test && npx vite preview --outDir dist-test', url: 'http://127.0.0.1:5198/', reuseExistingServer: true, timeout: 60_000 },
});
