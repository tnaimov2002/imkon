import { defineConfig, devices } from '@playwright/test';

/**
 * P0 safety-critical E2E configuration.
 *
 * Scope: the four life-safety dashboard flows (crisis, mental-health, health,
 * predictive-health). These tests are a permanent regression guard — they must
 * never fabricate a green. By default they NEVER fire a real emergency dispatch;
 * the live-dispatch assertions are gated behind P0_LIVE_DISPATCH=1.
 *
 * Required env (no secrets are committed):
 *   P0_USER_A_EMAIL / P0_USER_A_PASSWORD  — seeded test user A
 *   (optional) P0_BASE_URL                — defaults to http://localhost:5173
 */
const baseURL = process.env.P0_BASE_URL ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './e2e/p0-safety',
  globalSetup: './e2e/p0-safety/global-setup.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: 'e2e/p0-safety/report', open: 'never' }]],
  use: {
    baseURL,
    storageState: 'e2e/p0-safety/.auth/userA.json',
    trace: 'on',
    screenshot: 'on',
    video: 'retain-on-failure',
    // Crisis dispatch + PHQ-9 self-harm escalation must run without real-world
    // outbound alerts. Geolocation is granted to a fixed test coordinate so the
    // location path is exercised deterministically.
    permissions: ['geolocation'],
    geolocation: { latitude: 41.311081, longitude: 69.240562 },
    locale: 'en-US',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'pnpm --filter @imkon/web dev --port 5173 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 180_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
