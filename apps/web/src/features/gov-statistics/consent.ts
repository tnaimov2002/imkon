/**
 * Statistical-participation consent — client-side only.
 *
 * SCOPE NOTE (important, surfaced to the user in the UI):
 * There is no consent column on any bridged table today, so this preference is
 * stored in `localStorage` on this device only. It is NOT yet transmitted to
 * the server and therefore does NOT yet change how (or whether) any data is
 * aggregated. It records the user's intent locally until a real
 * `statistical_consent_level` column exists on the user/profile table.
 * See audit/raw/shared-requests-gov-statistics.md for the requested column.
 *
 * We deliberately do NOT claim the choice has any backend effect — that would
 * be fabricated success. The UI states the device-local scope explicitly.
 */

export const CONSENT_LEVELS = [
  'none',
  'basic_demographics',
  'full_anonymized',
  'identified_research',
] as const;

export type ConsentLevel = (typeof CONSENT_LEVELS)[number];

export const DEFAULT_CONSENT: ConsentLevel = 'none';

const STORAGE_KEY = 'imkon.gov-statistics.consent.v1';

function isConsentLevel(value: unknown): value is ConsentLevel {
  return typeof value === 'string' && (CONSENT_LEVELS as readonly string[]).includes(value);
}

/** Read the locally-stored consent level. Falls back to DEFAULT_CONSENT. */
export function readConsent(): ConsentLevel {
  if (typeof window === 'undefined') return DEFAULT_CONSENT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isConsentLevel(raw) ? raw : DEFAULT_CONSENT;
  } catch {
    return DEFAULT_CONSENT;
  }
}

/** Persist the consent level locally. Returns false if storage is unavailable. */
export function writeConsent(level: ConsentLevel): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, level);
    return true;
  } catch {
    return false;
  }
}
