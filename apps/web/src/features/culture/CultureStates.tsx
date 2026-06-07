/**
 * Shared honest async-state primitives for Culture & Arts screens:
 * skeleton (loading), error (with retry), and empty. Keeps every screen's
 * loading/error/empty handling consistent and WCAG-friendly.
 */
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface GridSkeletonProps {
  /** Number of placeholder cards. */
  count?: number;
}

/** Pulsing card grid placeholder, announced as a busy status region. */
export function CultureGridSkeleton({ count = 6 }: GridSkeletonProps) {
  const { t } = useTranslation('culture');
  return (
    <div
      className="cu-grid"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('state.loading', 'Yuklanmoqda')}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cu-skeleton-card" aria-hidden="true">
          <div className="cu-skeleton-banner" />
          <div className="cu-skeleton-body">
            <div className="cu-skeleton-line cu-skeleton-line-lg" />
            <div className="cu-skeleton-line" />
            <div className="cu-skeleton-line cu-skeleton-line-sm" />
          </div>
        </div>
      ))}
      <span className="cu-sr-only">{t('state.loading', 'Yuklanmoqda')}</span>
    </div>
  );
}

/** Vertical list placeholder for event/film rows. */
export function CultureListSkeleton({ count = 4 }: GridSkeletonProps) {
  const { t } = useTranslation('culture');
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('state.loading', 'Yuklanmoqda')}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cu-skeleton-row" aria-hidden="true">
          <div className="cu-skeleton-thumb" />
          <div className="cu-skeleton-body" style={{ flex: 1 }}>
            <div className="cu-skeleton-line cu-skeleton-line-lg" />
            <div className="cu-skeleton-line" />
            <div className="cu-skeleton-line cu-skeleton-line-sm" />
          </div>
        </div>
      ))}
      <span className="cu-sr-only">{t('state.loading', 'Yuklanmoqda')}</span>
    </div>
  );
}

interface ErrorStateProps {
  message?: string | null;
  onRetry?: () => void;
}

/** Honest error panel with an optional retry. */
export function CultureErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation('culture');
  return (
    <div className="cu-empty" role="alert">
      <AlertCircle className="cu-state-icon" size={40} aria-hidden="true" />
      <div className="cu-empty-title">{t('state.error_title', 'Maʼlumotni yuklab boʻlmadi')}</div>
      <p style={{ margin: '0.25rem 0 1rem' }}>
        {message || t('state.error_desc', 'Iltimos, keyinroq qayta urinib koʻring.')}
      </p>
      {onRetry && (
        <button className="cu-btn cu-btn-outline" onClick={onRetry}>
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
export function CultureEmptyState({ emoji = '🗂️', title, description }: EmptyStateProps) {
  return (
    <div className="cu-empty" role="status">
      <div className="cu-empty-emoji" aria-hidden="true">
        {emoji}
      </div>
      <div className="cu-empty-title">{title}</div>
      {description && <p style={{ margin: '0.25rem 0 0' }}>{description}</p>}
    </div>
  );
}
