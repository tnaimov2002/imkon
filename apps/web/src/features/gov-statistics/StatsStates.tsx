/**
 * Shared honest async-state primitives for the Government Statistics surface:
 * loading skeleton, error panel with retry, empty state, and an
 * "official statistics integration pending" panel for series that are not yet
 * available in the live data (no fabrication).
 */

import { AlertTriangle, Inbox, RefreshCw, Clock } from 'lucide-react';
import { Button } from '@/components/ui';

/* ── Loading skeleton ── */

export function StatsRowSkeleton({ label, rows = 5 }: { label: string; rows?: number }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="gs-skeleton-wrap">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="gs-skeleton-row" aria-hidden="true">
          <div className="gs-skeleton-bar gs-skeleton-bar--label" />
          <div className="gs-skeleton-bar gs-skeleton-bar--value" />
        </div>
      ))}
    </div>
  );
}

/* ── Error panel ── */

interface ErrorProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function StatsErrorState({ title, message, retryLabel, onRetry }: ErrorProps) {
  return (
    <div role="alert" className="gs-state gs-state--error">
      <AlertTriangle className="gs-state__icon" aria-hidden="true" />
      <div className="gs-state__body">
        <p className="gs-state__title">{title}</p>
        <p className="gs-state__msg">{message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry} className="gs-state__action">
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        {retryLabel}
      </Button>
    </div>
  );
}

/* ── Empty state ── */

export function StatsEmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div role="status" className="gs-state gs-state--empty">
      <Inbox className="gs-state__icon" aria-hidden="true" />
      <div className="gs-state__body">
        <p className="gs-state__title">{title}</p>
        <p className="gs-state__msg">{message}</p>
      </div>
    </div>
  );
}

/* ── Honest "integration pending" panel ── */

interface PendingProps {
  title: string;
  message: string;
  badge: string;
}

export function StatsPendingState({ title, message, badge }: PendingProps) {
  return (
    <div role="note" className="gs-state gs-state--pending">
      <Clock className="gs-state__icon" aria-hidden="true" />
      <div className="gs-state__body">
        <div className="gs-state__title-row">
          <p className="gs-state__title">{title}</p>
          <span className="gs-pending-badge">{badge}</span>
        </div>
        <p className="gs-state__msg">{message}</p>
      </div>
    </div>
  );
}
