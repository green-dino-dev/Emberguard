import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end configuration.
 * The suite runs against the production build served by `vite preview`
 * (base path /Emberguard/, the same artifact that GitHub Pages hosts).
 * Run `npm run build` first, or use `npm run e2e` (which builds for you).
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 300_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173/Emberguard/',
    viewport: { width: 1280, height: 720 },
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
  ],
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173/Emberguard/',
    reuseExistingServer: true,
    timeout: 90_000,
  },
});
