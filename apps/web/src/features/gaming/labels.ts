/**
 * labels.ts — Translation-key helpers for gaming enumerations.
 *
 * The `games` table stores `category` as a free text slug and
 * `accessibility_features` as a string[] of slugs. These helpers map each slug to
 * an i18n key under the `gaming` namespace. Unknown slugs fall back to the raw
 * value so the UI never crashes on a newly-seeded category/feature — it shows the
 * honest raw slug until a translation is added.
 */

/** i18n key for a game category (gaming.categories.<slug>). Returns the key. */
export function categoryKey(slug: string): string {
  return `categories.${slug}`;
}

/** i18n key for an accessibility feature (gaming.features.<slug>). */
export function featureKey(slug: string): string {
  return `features.${slug}`;
}

/** Distinct category slugs observed across a list of games, in stable order. */
export function distinctCategories(slugs: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of slugs) {
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}
