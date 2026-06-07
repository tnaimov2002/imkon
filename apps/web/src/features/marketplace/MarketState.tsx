/**
 * MarketState.tsx — Reusable loading / error / empty state primitives for the
 * marketplace, styled with the marketplace design system.
 */
import { RefreshCw, Inbox, AlertCircle } from 'lucide-react';

interface ProductSkeletonGridProps {
  count?: number;
}

export function ProductSkeletonGrid({ count = 6 }: ProductSkeletonGridProps) {
  return (
    <div className="mk-product-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mk-product-card mk-skel-card">
          <div className="mk-skel mk-skel-img" />
          <div className="mk-product-body">
            <div className="mk-skel mk-skel-line" style={{ width: '80%' }} />
            <div className="mk-skel mk-skel-line" style={{ width: '50%' }} />
            <div className="mk-skel mk-skel-line" style={{ width: '40%', marginTop: '0.75rem' }} />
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

export function MarketLoading({ label, count }: LoadingProps) {
  return (
    <div role="status" aria-live="polite">
      <span className="mk-sr-only">{label}</span>
      <ProductSkeletonGrid {...(count !== undefined ? { count } : {})} />
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function MarketError({ title, message, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div className="mk-state" role="alert">
      <AlertCircle size={32} aria-hidden="true" className="mk-state-icon mk-state-icon-error" />
      <p className="mk-state-title">{title}</p>
      <p className="mk-state-msg">{message}</p>
      <button type="button" className="mk-btn mk-btn-outline" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> {retryLabel}
      </button>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  message?: string;
  action?: { label: string; onClick: () => void };
}

export function MarketEmpty({ title, message, action }: EmptyStateProps) {
  return (
    <div className="mk-state">
      <Inbox size={32} aria-hidden="true" className="mk-state-icon" />
      <p className="mk-state-title">{title}</p>
      {message && <p className="mk-state-msg">{message}</p>}
      {action && (
        <button type="button" className="mk-btn mk-btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
