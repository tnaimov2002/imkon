/**
 * programCatalog.ts — Single source of truth for the IMKON certification program
 * catalogue (categories, programs, requirements and fees).
 *
 * This is platform-defined reference content (the certification scheme itself),
 * not user/database data — so a typed in-folder constant is the honest, stable
 * home for it. The previous implementation duplicated overlapping program lists
 * across CertificationPrograms.tsx and CertificationApply.tsx; both now read from
 * here, removing drift.
 *
 * Display labels (titles, descriptions, requirements) are i18n keys resolved
 * against the `certifications` namespace so all four locales render real
 * translations. Fees are honest: a numeric `feeUzs` of 0 means the program is
 * free; a positive number is the real published fee in UZS.
 */

export type ProgramCategory = 'pwd' | 'professional' | 'organization';

export interface CertificationProgram {
  /** Stable identifier persisted with an application. */
  id: string;
  category: ProgramCategory;
  /** i18n key suffix under certifications.programs.items.<id>.* */
  titleKey: string;
  descKey: string;
  reqsKey: string;
  /** Published fee in UZS. 0 = free. */
  feeUzs: number;
}

export interface CategoryMeta {
  id: ProgramCategory;
  emoji: string;
  /** i18n key under certifications.categories.<id>.* */
  labelKey: string;
}

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'pwd', emoji: '♿', labelKey: 'pwd' },
  { id: 'professional', emoji: '👨‍⚕️', labelKey: 'professional' },
  { id: 'organization', emoji: '🏢', labelKey: 'organization' },
] as const;

export const PROGRAMS: readonly CertificationProgram[] = [
  // ── PWD individuals ──
  { id: 'self-advocacy', category: 'pwd', titleKey: 'self-advocacy', descKey: 'self-advocacy', reqsKey: 'self-advocacy', feeUzs: 0 },
  { id: 'digital-skills', category: 'pwd', titleKey: 'digital-skills', descKey: 'digital-skills', reqsKey: 'digital-skills', feeUzs: 0 },
  { id: 'entrepreneurship', category: 'pwd', titleKey: 'entrepreneurship', descKey: 'entrepreneurship', reqsKey: 'entrepreneurship', feeUzs: 50000 },
  { id: 'mental-resilience', category: 'pwd', titleKey: 'mental-resilience', descKey: 'mental-resilience', reqsKey: 'mental-resilience', feeUzs: 0 },
  { id: 'community-ambassador', category: 'pwd', titleKey: 'community-ambassador', descKey: 'community-ambassador', reqsKey: 'community-ambassador', feeUzs: 0 },
  // ── Professionals ──
  { id: 'rights-specialist', category: 'professional', titleKey: 'rights-specialist', descKey: 'rights-specialist', reqsKey: 'rights-specialist', feeUzs: 500000 },
  { id: 'competent-physician', category: 'professional', titleKey: 'competent-physician', descKey: 'competent-physician', reqsKey: 'competent-physician', feeUzs: 500000 },
  { id: 'inclusive-educator', category: 'professional', titleKey: 'inclusive-educator', descKey: 'inclusive-educator', reqsKey: 'inclusive-educator', feeUzs: 300000 },
  { id: 'sign-interpreter', category: 'professional', titleKey: 'sign-interpreter', descKey: 'sign-interpreter', reqsKey: 'sign-interpreter', feeUzs: 400000 },
  { id: 'career-counselor', category: 'professional', titleKey: 'career-counselor', descKey: 'career-counselor', reqsKey: 'career-counselor', feeUzs: 300000 },
  { id: 'tour-guide', category: 'professional', titleKey: 'tour-guide', descKey: 'tour-guide', reqsKey: 'tour-guide', feeUzs: 200000 },
  // ── Organizations ──
  { id: 'inclusive-employer', category: 'organization', titleKey: 'inclusive-employer', descKey: 'inclusive-employer', reqsKey: 'inclusive-employer', feeUzs: 2000000 },
  { id: 'accessible-venue', category: 'organization', titleKey: 'accessible-venue', descKey: 'accessible-venue', reqsKey: 'accessible-venue', feeUzs: 1500000 },
  { id: 'accessible-healthcare', category: 'organization', titleKey: 'accessible-healthcare', descKey: 'accessible-healthcare', reqsKey: 'accessible-healthcare', feeUzs: 2000000 },
  { id: 'inclusive-institution', category: 'organization', titleKey: 'inclusive-institution', descKey: 'inclusive-institution', reqsKey: 'inclusive-institution', feeUzs: 1500000 },
  { id: 'friendly-business', category: 'organization', titleKey: 'friendly-business', descKey: 'friendly-business', reqsKey: 'friendly-business', feeUzs: 1000000 },
] as const;

/** Programs grouped by category, preserving catalogue order. */
export function programsByCategory(category: ProgramCategory): CertificationProgram[] {
  return PROGRAMS.filter((p) => p.category === category);
}

/** Lookup a single program by its stable id. */
export function getProgram(id: string): CertificationProgram | undefined {
  return PROGRAMS.find((p) => p.id === id);
}

/** Count of programs in a category (used for the honest "N programs" badge). */
export function categoryCount(category: ProgramCategory): number {
  return programsByCategory(category).length;
}

/**
 * Format a fee for display. Returns null when free so the caller can render a
 * localized "Free" label instead of "0 UZS".
 */
export function formatFee(feeUzs: number): string | null {
  if (feeUzs <= 0) return null;
  return `${feeUzs.toLocaleString('uz-UZ')} UZS`;
}
