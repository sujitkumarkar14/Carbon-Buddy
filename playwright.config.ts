import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4173';

/**
 * Single happy-path E2E suite, intentionally scoped to mock-provider mode only.
 * In CI the production build + `vite preview` are started by the workflow, so the
 * web server is only auto-managed for local runs (reuseExistingServer keeps it cheap).
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.CI
    ? undefined
    : {
        command: 'npm run build && npm run preview',
        url: BASE_URL,
        reuseExistingServer: true,
        timeout: 120_000,
        env: { VITE_USE_MOCK_PROVIDERS: 'true' },
      },
});
