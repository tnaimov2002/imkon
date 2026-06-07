/**
 * Display formatting helpers for the services marketplace.
 */
import { localeFor } from '@/features/dashboard/locale';

/** Formats an integer UZS amount with locale grouping, e.g. "150 000". */
export function formatUzs(amount: number | null | undefined, language: string | undefined): string {
  if (amount == null || Number.isNaN(amount)) return '—';
  try {
    return new Intl.NumberFormat(localeFor(language)).format(amount);
  } catch {
    return String(amount);
  }
}

/** Formats a rating to one decimal, or null-safe placeholder. */
export function formatRating(rating: number | null | undefined): string {
  if (rating == null || Number.isNaN(rating)) return '—';
  return rating.toFixed(1);
}

/** Maps an order status to a CSS status-pill class. */
export function orderStatusClass(status: string | null | undefined): string {
  switch ((status ?? '').toLowerCase()) {
    case 'pending':
      return 'mkt-status-pending';
    case 'confirmed':
    case 'processing':
    case 'shipped':
      return 'mkt-status-active';
    case 'delivered':
    case 'completed':
      return 'mkt-status-done';
    case 'cancelled':
    case 'canceled':
      return 'mkt-status-cancelled';
    default:
      return 'mkt-status-pending';
  }
}
