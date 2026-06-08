import { chromium, type FullConfig } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Signs in test User A through the REAL SignIn UI (format-agnostic — does not
 * guess the supabase-js localStorage shape) and saves the authenticated
 * storage state for every spec to reuse.
 *
 * Language is forced to English before first paint so role/name selectors are
 * stable; the underlying behaviour is language-independent.
 */
const AUTH_FILE = 'e2e/p0-safety/.auth/userA.json';

async function globalSetup(config: FullConfig) {
  const baseURL = process.env.P0_BASE_URL ?? 'http://localhost:5173';
  const email = process.env.P0_USER_A_EMAIL;
  const password = process.env.P0_USER_A_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'P0_USER_A_EMAIL and P0_USER_A_PASSWORD must be set (seeded test user A). ' +
        'These are throwaway audit accounts; they are intentionally not committed.',
    );
  }

  mkdirSync(dirname(AUTH_FILE), { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Force English + skip any first-run language gate before the app boots.
  await page.addInitScript(() => {
    try {
      localStorage.setItem('imkon_language', 'en');
      localStorage.setItem('i18nextLng', 'en');
    } catch {
      /* storage may be unavailable in some contexts — non-fatal */
    }
  });

  await page.goto(`${baseURL}/sign-in`, { waitUntil: 'domcontentloaded' });

  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole('button', { name: /sign in|kirish|войти/i }).first().click();

  // The dashboard guard redirects unauthenticated users to /sign-in; reaching
  // /dashboard proves a real session was established.
  await page.waitForURL(/\/dashboard(\/|$)/, { timeout: 30_000 });

  await page.context().storageState({ path: AUTH_FILE });
  await browser.close();
}

export default globalSetup;
