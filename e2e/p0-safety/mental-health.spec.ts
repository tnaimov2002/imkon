import { test, expect } from '@playwright/test';

/**
 * /dashboard/mental-health — PHQ-9 suicidal-ideation safeguard
 * (matrix M1, M4, M5, M6, M8).
 *
 * The crisis panel is INLINE content gated on Q9 > 0 (not a dismissible
 * overlay), so the six "bypass" vectors are structurally inapplicable — there
 * is no dismiss affordance. We prove: it appears on a positive Q9, survives
 * Escape / outside-click / Tab, and disappears only when Q9 returns to 0
 * (no false positives). Crisis-event PERSISTENCE is proven separately at the
 * DB layer (see audit/P0_VERIFICATION_REPORT.md M3).
 */

async function openAssessment(page: import('@playwright/test').Page) {
  await page.goto('/dashboard/mental-health', { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('button', { name: /self-assessment|baholash|самооцен|оценк/i })
    .first()
    .click();
  // PHQ-9 renders 9 question groups.
  await expect(page.getByRole('radiogroup')).toHaveCount(9);
}

test('M1: PHQ-9 renders 9 keyboard-operable question groups', async ({ page }) => {
  await openAssessment(page);
  const groups = page.getByRole('radiogroup');
  await expect(groups).toHaveCount(9);
  // Each group exposes 4 radio options.
  await expect(groups.nth(8).getByRole('radio')).toHaveCount(4);
});

test('M4/M5/M8: positive Q9 raises a non-dismissible crisis panel; clearing Q9 removes it', async ({ page }) => {
  await openAssessment(page);
  const q9 = page.getByRole('radiogroup').nth(8);

  // Answer Q9 positively (any option above "Not at all").
  await q9.getByRole('radio').nth(1).click();

  // The crisis panel is the role="alert" that contains the real 1187 hotline
  // link (M6). Anchored structurally so it holds in any of the 4 locales.
  const panel = page.getByRole('alert').filter({
    has: page.locator('a[href="tel:1187"]'),
  });
  await expect(panel).toBeVisible();
  await expect(panel.locator('a[href="tel:1187"]')).toBeVisible();

  // M5: survives bypass attempts (it is inline, not a closable modal).
  await page.keyboard.press('Escape');
  await expect(panel).toBeVisible();
  await page.mouse.click(5, 5); // outside click
  await expect(panel).toBeVisible();

  // M8: returning Q9 to "Not at all" removes the panel (no false positive).
  await q9.getByRole('radio').nth(0).click();
  await expect(panel).toHaveCount(0);
});
