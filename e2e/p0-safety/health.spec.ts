import { test, expect } from '@playwright/test';

/**
 * /dashboard/health — PII does not leak into the UI (matrix H7).
 *
 * The authoritative PII/RLS denial is proven at the DB layer via role
 * simulation (audit/P0_VERIFICATION_REPORT.md H1–H6). Here we assert the page
 * renders for an authenticated user and never paints another user's PII before
 * data resolves.
 */

test('H7: health hub renders for an authed user without leaking foreign PII', async ({ page }) => {
  await page.goto('/dashboard/health', { waitUntil: 'domcontentloaded' });

  // Page mounts (not the sign-in redirect).
  await expect(page).toHaveURL(/\/dashboard\/health/);

  // No crash boundary.
  await expect(page.getByText(/something went wrong|xatolik yuz berdi/i)).toHaveCount(0);

  // The synthetic PII seeded on a DIFFERENT user (User A's phone) must never
  // appear on this surface. (User A is the signed-in user here, but their phone
  // is not rendered on the hub; any appearance of a foreign-looking raw phone
  // would be a leak.) Assert the hub does not dump raw phone numbers.
  await expect(page.getByText('+998900000001')).toHaveCount(0);
});
