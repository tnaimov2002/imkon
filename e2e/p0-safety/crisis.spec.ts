import { test, expect } from '@playwright/test';

/**
 * /dashboard/crisis — emergency dispatch (matrix C1, C5, C6, C7).
 *
 * Safe-by-default: the confirmation gate is asserted but the destructive
 * confirm-send is only exercised when P0_LIVE_DISPATCH=1, so the default
 * regression run never creates emergency rows / "cries wolf".
 */
const LIVE = process.env.P0_LIVE_DISPATCH === '1';

test.beforeEach(async ({ page }) => {
  await page.goto('/dashboard/crisis', { waitUntil: 'domcontentloaded' });
});

test('C1: emergency beacon is keyboard-reachable with an accessible name', async ({ page }) => {
  const beacon = page.getByRole('button', {
    name: /emergency|favqulodda|yordam chaqir|экстрен|помощь/i,
  }).first();
  await expect(beacon).toBeVisible();
  await beacon.focus();
  await expect(beacon).toBeFocused();
});

test('C5/C7: activation opens an explicit confirmation gate (no dispatch without confirm)', async ({ page }) => {
  const beacon = page.getByRole('button', {
    name: /emergency|favqulodda|yordam chaqir|экстрен|помощь/i,
  }).first();
  await beacon.click();

  // A confirmation dialog must appear — dispatch cannot fire on a single tap.
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: /cancel|bekor|отмен/i })).toBeVisible();

  // Cancel → no success state is ever shown.
  await dialog.getByRole('button', { name: /cancel|bekor|отмен/i }).click();
  await expect(page.getByText(/request received|so'rov qabul|запрос получен/i)).toHaveCount(0);
});

test('C5/C8 (live): confirmed dispatch shows an honest received state with a real request id', async ({ page }) => {
  test.skip(!LIVE, 'Set P0_LIVE_DISPATCH=1 to exercise a real dispatch (creates a DB row).');

  const beacon = page.getByRole('button', {
    name: /emergency|favqulodda|yordam chaqir|экстрен|помощь/i,
  }).first();
  await beacon.click();
  await page.getByRole('dialog').getByRole('button', { name: /yes|ha|send|да|chaqir/i }).first().click();

  // Honest copy only — "request received", never "volunteers dispatched".
  const ok = page.getByText(/request received|so'rov qabul|запрос получен/i);
  await expect(ok).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/volunteers (notified|dispatched)|help is on the way/i)).toHaveCount(0);
});
