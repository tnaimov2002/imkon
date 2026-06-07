# Shared-file / cross-ownership requests — feature: landing

The landing remediation is self-contained: all changes are within
`apps/web/src/features/landing/**` and the `landing` i18n namespace. There are no
blocking cross-ownership dependencies. The items below are informational requests
for owners of shared concerns.

---

## 1. Verified social / partner assets (content / brand owner)

The footer now exposes only the one verified channel (developer Telegram). When
official IMKON social accounts and confirmed partner logos exist, the brand owner
should provide:
- Real social URLs (Telegram/Instagram/YouTube) to re-add to the footer.
- Confirmed partner logos + names to replace the current honest "aspirational"
  partners band (`landing.partners.*`). Until then the band is labeled as
  intended/target partners with an explicit note (no fabricated sponsorship).

## 2. platform_statistics freshness (data owner)

The impact band reads `public.platform_statistics` (anon) and shows the latest
period's overall (region = null) value for: `total_users`, `jobs_placed`,
`courses_completed`, `support_requests_resolved`. Keep these rows current; if a
metric is missing the UI falls back to honest intrinsic product facts rather than
showing a fabricated number. No schema change requested.

## 3. Demo video (product / marketing owner)

The final-CTA "Watch demo" control was dead. Since no demo video exists, it now
honestly scrolls to the feature overview (`#modules`). If/when a real demo is
produced, the control can be re-pointed to it.
