/**
 * Shared honest async-state primitives for IMKON Sayohat screens:
 * skeleton (loading), error (with retry), and empty. Keeps every screen's
 * loading/error/empty handling consistent and WCAG-friendly.
 */
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CountProps {
  /** Number of placeholder cards/rows. */
  count?: number;
}

/** Pulsing card-grid placeholder, announced as a busy status region. */
export function TourismGridSkeleton({ count = 6 }: CountProps) {
  const { t } = useTranslation('tourism');
  return (
    <div
      className="tr-grid"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('state.loading', 'Yuklanmoqda')}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tr-skeleton-card" aria-hidden="true">
          <div className="tr-skeleton-banner" />
          <div className="tr-skeleton-body">
            <div className="tr-skeleton-line tr-skeleton-line-lg" />
            <div className="tr-skeleton-line" />
            <div className="tr-skeleton-line tr-skeleton-line-sm" />
          </div>
        </div>
      ))}
      <span className="tr-sr-only">{t('state.loading', 'Yuklanmoqda')}</span>
    </div>
  );
}

/** Vertical list placeholder for transport rows. */
export function TourismListSkeleton({ count = 4 }: CountProps) {
  const { t } = useTranslation('tourism');
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t('state.loading', 'Yuklanmoqda')}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tr-skeleton-row" aria-hidden="true">
          <div className="tr-skeleton-thumb" />
          <div className="tr-skeleton-body" style={{ flex: 1 }}>
            <div className="tr-skeleton-line tr-skeleton-line-lg" />
            <div className="tr-skeleton-line" />
            <div className="tr-skeleton-line tr-skeleton-line-sm" />
          </div>
        </div>
      ))}
      <span className="tr-sr-only">{t('state.loading', 'Yuklanmoqda')}</span>
    </div>
  );
}

interface ErrorStateProps {
  message?: string | null;
  onRetry?: () => void;
}

/** Honest error panel with an optional retry. */
export function TourismErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation('tourism');
  return (
    <div className="tr-empty" role="alert">
      <AlertCircle className="tr-state-icon" size={40} aria-hidden="true" />
      <div className="tr-empty-title">{t('state.error_title', 'Maʼlumotni yuklab boʻlmadi')}</div>
      <p style={{ margin: '0.25rem 0 1rem' }}>
        {message || t('state.error_desc', 'Iltimos, keyinroq qayta urinib koʻring.')}
      </p>
      {onRetry && (
        <button className="tr-btn tr-btn-outline" onClick={onRetry}>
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
export function TourismEmptyState({ emoji = '🗂️', title, description }: EmptyStateProps) {
  return (
    <div className="tr-empty" role="status">
      <div className="tr-empty-emoji" aria-hidden="true">
        {emoji}
      </div>
      <div className="tr-empty-title">{title}</div>
      {description && <p style={{ margin: '0.25rem 0 0' }}>{description}</p>}
    </div>
  );
}
