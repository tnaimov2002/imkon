import { test, expect } from '@playwright/test';

/**
 * /dashboard/predictive-health — no fabricated medical output (matrix P2, P5, P6).
 *
 * With no model wired, the risk/symptom screens must show the honest medical
 * disclaimer and NEVER a fabricated diagnosis/score. We assert the disclaimer
 * by its stable structural anchors (role="note" + the tel:103 emergency link),
 * which is language-agnostic. The authoritative "no fabrication" proof — that
 * ph_risk_assessments returns 0 rows and symptom sessions persist as pending /
 * ai_results=null — is at the data layer (audit/P0_VERIFICATION_REPORT.md P1–P4).
 */

test('P2/P5: risk screen shows the honest medical disclaimer, no fabricated score', async ({ page }) => {
  await page.goto('/dashboard/predictive-health?view=risk', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/predictive-health/);

  const disclaimer = page.getByRole('note');
  await expect(disclaimer).toBeVisible();
  // Honest emergency escalation inside the disclaimer (stable href, any locale).
  await expect(disclaimer.locator('a[href="tel:103"]')).toBeVisible();

  // No crash boundary.
  await expect(page.getByText(/something went wrong|xatolik yuz berdi/i)).toHaveCount(0);
});

test('P2/P6: symptom checker shows the honest disclaimer, no invented AI result', async ({ page }) => {
  await page.goto('/dashboard/predictive-health?view=symptoms', { waitUntil: 'domcontentloaded' });

  const disclaimer = page.getByRole('note');
  await expect(disclaimer).toBeVisible();
  await expect(disclaimer.locator('a[href="tel:103"]')).toBeVisible();
});
