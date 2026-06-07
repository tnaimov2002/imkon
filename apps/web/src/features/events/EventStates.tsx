/**
 * Shared honest async-state primitives for Events screens:
 * skeleton (loading), error (with retry), and empty. Keeps every screen's
 * loading/error/empty handling consistent and WCAG-friendly.
 */
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CountProps {
  /** Number of placeholder rows. */
  count?: number;
}

/** Vertical list placeholder for event rows, announced as a busy status region. */
export function EventsListSkeleton({ count = 4 }: CountProps) {
  const { t } = useTranslation('events');
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('state.loading', 'Yuklanmoqda')}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="evt-skeleton-row" aria-hidden="true">
          <div className="evt-skeleton-thumb" />
          <div className="evt-skeleton-body">
            <div className="evt-skeleton-line evt-skeleton-line-lg" />
            <div className="evt-skeleton-line" />
            <div className="evt-skeleton-line evt-skeleton-line-sm" />
          </div>
        </div>
      ))}
      <span className="evt-sr-only">{t('state.loading', 'Yuklanmoqda')}</span>
    </div>
  );
}

interface ErrorStateProps {
  message?: string | null;
  onRetry?: () => void;
}

/** Honest error panel with an optional retry. */
export function EventsErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation('events');
  return (
    <div className="evt-empty" role="alert">
      <AlertCircle className="evt-state-icon" size={40} aria-hidden="true" />
      <div className="evt-empty-title">{t('state.error_title', 'Maʼlumotni yuklab boʻlmadi')}</div>
      <p className="evt-empty-desc">
        {message || t('state.error_desc', 'Iltimos, keyinroq qayta urinib koʻring.')}
      </p>
      {onRetry && (
        <button className="evt-btn evt-btn-outline" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> {t('state.retry', 'Qayta urinish')}
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
}

/** Honest empty state (no fabricated content). */
export function EventsEmptyState({ emoji = '📅', title, description }: EmptyStateProps) {
  return (
    <div className="evt-empty" role="status">
      <div className="evt-empty-emoji" aria-hidden="true">
        {emoji}
      </div>
      <div className="evt-empty-title">{title}</div>
      {description && <p className="evt-empty-desc">{description}</p>}
    </div>
  );
}
