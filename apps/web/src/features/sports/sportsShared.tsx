/**
 * Shared presentational helpers for the Sport va Fitness screens.
 *
 * Centralizes honest async-state UI (skeleton / error / empty), the
 * activity-category → emoji mapping (decorative only, aria-hidden), and a
 * couple of small formatting helpers so screens stay focused.
 */

import type { ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/** Decorative emoji per activity category/slug. Purely visual (aria-hidden). */
const SLUG_EMOJI: Record<string, string> = {
  'para-suzish': '🏊',
  'aravachada-basketbol': '🏀',
  'para-atletika': '🏃',
  golbol: '🔔',
  'otirib-voleybol': '🏐',
  'para-shaxmat': '♟️',
};

const CATEGORY_EMOJI: Record<string, string> = {
  aquatic: '🏊',
  team: '🤾',
  athletics: '🏃',
  mind: '🧠',
};

export function activityEmoji(slug: string | null, category: string | null): string {
  if (slug && SLUG_EMOJI[slug]) return SLUG_EMOJI[slug];
  if (category && CATEGORY_EMOJI[category]) return CATEGORY_EMOJI[category];
  return '🏅';
}

/** Format a UZS integer with locale grouping, normalized to plain spaces. */
export function formatUzs(value: number | null | undefined): string {
  if (value == null) return '';
  return new Intl.NumberFormat('uz-UZ').format(value).replace(/\s/g, ' ');
}

/** Day/month parts for an event date box. */
export function eventDateParts(iso: string | null, lang: string): { day: string; month: string } {
  if (!iso) return { day: '—', month: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: '—', month: '' };
  const localeTag = lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ';
  return {
    day: String(d.getDate()),
    month: new Intl.DateTimeFormat(localeTag, { month: 'short' }).format(d),
  };
}

/* ── Async-state presentational blocks ── */

interface StateProps {
  title: string;
  description: string;
}

export function SportsError({
  title,
  description,
  retryLabel,
  onRetry,
}: StateProps & { retryLabel: string; onRetry: () => void }) {
  return (
    <div className="sp-empty" role="alert">
      <div className="sp-empty-emoji" aria-hidden="true">
        <AlertTriangle size={48} style={{ color: '#dc2626' }} />
      </div>
      <div className="sp-empty-title">{title}</div>
      <div className="sp-empty-desc">{description}</div>
      <button className="sp-btn sp-btn-outline" style={{ marginTop: '1rem' }} onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> {retryLabel}
      </button>
    </div>
  );
}

export function SportsEmpty({
  title,
  description,
  emoji = '🔍',
  action,
}: StateProps & { emoji?: string; action?: ReactNode }) {
  return (
    <div className="sp-empty">
      <div className="sp-empty-emoji" aria-hidden="true">
        {emoji}
      </div>
      <div className="sp-empty-title">{title}</div>
      <div className="sp-empty-desc">{description}</div>
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}

/** Simple shimmering placeholder grid while a catalog loads. */
export function SportsSkeletonGrid({ count = 6, label }: { count?: number; label: string }) {
  return (
    <div className="sp-activity-grid" aria-busy="true" aria-label={label}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="sp-skeleton-card" aria-hidden="true" />
      ))}
    </div>
  );
}
