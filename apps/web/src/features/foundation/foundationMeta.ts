/**
 * Static, non-data presentation metadata for campaign categories.
 * These are emoji/color hints keyed by the real `category` values present in
 * the soc_campaigns view (medical, equipment, education, housing). The human
 * label comes from i18n (foundation:category.*), so this is presentation-only,
 * not fabricated data.
 */
export interface CategoryMeta {
  emoji: string;
  color: string;
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  medical: { emoji: '🏥', color: '#f43f5e' },
  equipment: { emoji: '♿', color: '#6366f1' },
  education: { emoji: '📚', color: '#0ea5e9' },
  housing: { emoji: '🏠', color: '#f59e0b' },
};

/** Category filter keys for the programs screen (plus "all"). */
export const CATEGORY_KEYS = ['all', 'medical', 'equipment', 'education', 'housing'] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];
