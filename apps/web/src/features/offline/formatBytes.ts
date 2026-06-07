/**
 * formatBytes — human-readable byte formatting for the storage gauge/inventory.
 * Locale-aware number formatting; returns null-safe output for unknown sizes.
 */
const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

export function formatBytes(bytes: number | null | undefined, locale?: string): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '—';
  if (bytes <= 0) return `0 ${UNITS[0]}`;

  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    UNITS.length - 1,
  );
  const value = bytes / Math.pow(1024, exponent);
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: value < 10 && exponent > 0 ? 1 : 0,
  }).format(value);

  return `${formatted} ${UNITS[exponent]}`;
}
