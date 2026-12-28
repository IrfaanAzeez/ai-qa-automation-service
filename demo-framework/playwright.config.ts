import { defineConfig, devices } from '@playwright/test';

/** Build Playwright proxy settings from the standard HTTPS_PROXY env var, if set. */
function proxyFromEnv() {
  const raw = process.env.HTTPS_PROXY ?? process.env.https_proxy;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return {
      server: `${url.protocol}//${url.host}`,
      username: url.username ? decodeURIComponent(url.username) : undefined,
      password: url.password ? decodeURIComponent(url.password) : undefined,
      bypass: process.env.NO_PROXY ?? process.env.no_proxy,
    };
  } catch {
    return { server: raw };
  }
}

/**
 * Demo configuration.
 * - UI tests run against the public Sauce Demo store (a site built for testing practice).
 * - API tests run against JSONPlaceholder (a free fake REST API for testing).
 * No client systems, credentials, or data are involved.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
    // Honour a corporate/CI proxy when one is configured in the environment.
    proxy: proxyFromEnv(),
    // Only for environments behind a TLS-inspecting proxy with a private CA.
    // Off by default; never enable against production systems you don't control.
    ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === '1',
    // Sauce Demo marks elements with data-test attributes; point getByTestId at them.
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: 'ui-chromium',
      testMatch: /tests\/ui\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testMatch: /tests\/api\/.*\.spec\.ts/,
      use: { baseURL: process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com' },
    },
  ],
});
