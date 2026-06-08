import { test, expect } from '@playwright/test';

/**
 * Emergency response — UI regression guard (Tier 0/1).
 *
 * Safe by default: asserts the call-first panel, the confirmation gate, and the
 * contacts UI WITHOUT submitting a real request. The full confirm→submit flow
 * (which creates rows + alerts contacts) is gated behind EMERGENCY_LIVE=1.
 * Authoritative persistence / honesty / RLS evidence is at the DB+function layer
 * (audit/EMERGENCY_RESPONSE_REPORT.md).
 */
const LIVE = process.env.EMERGENCY_LIVE === '1';

test.beforeEach(async ({ page }) => {
  await page.goto('/dashboard/crisis', { waitUntil: 'domcontentloaded' });
});

test('Tier 0: real emergency numbers are the first, always-visible action', async ({ page }) => {
  // Call-first panel renders the real services as one-tap tel: links.
  await expect(page.locator('a[href="tel:103"]').first()).toBeVisible();
  await expect(page.locator('a[href="tel:1187"]').first()).toBeVisible();
  await expect(page.locator('a[href="tel:102"]').first()).toBeVisible();
});

test('Tier 1: the alert beacon is confirm-gated (no send on a single tap)', async ({ page }) => {
  const beacon = page.getByRole('button', {
    name: /alert my emergency contacts|aloqa shaxslarim|оповестить|контакт/i,
  }).first();
  await expect(beacon).toBeVisible();
  await beacon.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /cancel|bekor|отмен/i })).toBeVisible();

  // Cancel → no success/status text appears.
  await dialog.getByRole('button', { name: /cancel|bekor|отмен/i }).click();
  await expect(page.getByText(/request logged|so'rov ro|запрос заре/i)).toHaveCount(0);
});

test('Tier 1: emergency-contact management is present', async ({ page }) => {
  await expect(page.getByRole('button', { name: /add contact|shaxsi qo|qo[’'ʻ]shish|добавить контакт/i }).first()).toBeVisible();
});

test('honesty: no copy implies responders are dispatched or guaranteed', async ({ page }) => {
  await expect(page.getByText(/responders dispatched|help is on the way|volunteers (notified|dispatched)/i)).toHaveCount(0);
});

test('Tier 1 (live): confirmed alert shows honest status, never a false dispatch', async ({ page }) => {
  test.skip(!LIVE, 'Set EMERGENCY_LIVE=1 to exercise a real submit (creates rows you must clean).');
  const beacon = page.getByRole('button', { name: /alert my emergency contacts|aloqa shaxslarim/i }).first();
  await beacon.click();
  await page.getByRole('dialog').getByRole('button', { name: /yes|ha,|да,/i }).first().click();
  await expect(page.getByText(/request logged|so'rov|запрос/i).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/responders dispatched|help is on the way|volunteers (notified|dispatched)/i)).toHaveCount(0);
});
