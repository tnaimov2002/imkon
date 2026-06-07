/**
 * ArtisanalStates.tsx — Reusable loading / error / empty state primitives for
 * the artisanal marketplace.
 */
import { RefreshCw, Inbox, AlertCircle } from 'lucide-react';

interface SkeletonGridProps {
  count?: number;
}

export function CatalogSkeletonGrid({ count = 6 }: SkeletonGridProps) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border overflow-hidden"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
        >
          <div className="art-skel art-skel-img" />
          <div className="p-4">
            <div className="art-skel art-skel-line" style={{ width: '80%' }} />
            <div className="art-skel art-skel-line" style={{ width: '50%' }} />
            <div className="art-skel art-skel-line" style={{ width: '40%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

interface LoadingProps {
  label: string;
  count?: number;
}

export function ArtLoading({ label, count }: LoadingProps) {
  return (
    <div role="status" aria-live="polite">
      <span className="art-sr-only">{label}</span>
      <CatalogSkeletonGrid {...(count !== undefined ? { count } : {})} />
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ArtError({ title, message, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div className="art-state" role="alert">
      <AlertCircle size={32} aria-hidden="true" className="art-state-icon art-state-icon-error" />
      <p className="art-state-title">{title}</p>
      <p className="art-state-msg">{message}</p>
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium art-card-btn"
        style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
        onClick={onRetry}
      >
        <RefreshCw size={16} aria-hidden="true" /> {retryLabel}
      </button>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  message?: string;
}

export function ArtEmpty({ title, message }: EmptyStateProps) {
  return (
    <div className="art-state">
      <Inbox size={32} aria-hidden="true" className="art-state-icon" />
      <p className="art-state-title">{title}</p>
      {message && <p className="art-state-msg">{message}</p>}
    </div>
  );
}
