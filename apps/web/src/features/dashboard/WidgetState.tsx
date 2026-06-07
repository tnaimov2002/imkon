/**
 * Shared loading / error / empty primitives for dashboard widgets.
 * Keeps every widget's async states consistent and WCAG 2.2 AAA compliant
 * (aria-live for async updates, retry affordance, no color-only signalling).
 */
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface WidgetSkeletonProps {
  /** Number of skeleton rows to render. */
  rows?: number;
  label: string;
}

export function WidgetSkeleton({ rows = 3, label }: WidgetSkeletonProps) {
  return (
    <div className="space-y-2" aria-live="polite">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full" label={label} />
      ))}
    </div>
  );
}

interface WidgetErrorProps {
  message: string;
  onRetry: () => void;
  retryLabel: string;
}

export function WidgetError({ message, onRetry, retryLabel }: WidgetErrorProps) {
  return (
    <div className="space-y-2" role="alert" aria-live="assertive">
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#b00020]" aria-hidden="true" />
        <span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{message}</span>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
        style={{ color: 'var(--theme-primary)' }}
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" />
        {retryLabel}
      </button>
    </div>
  );
}

interface WidgetEmptyProps {
  message: string;
}

export function WidgetEmpty({ message }: WidgetEmptyProps) {
  return (
    <p className="text-xs py-2" style={{ color: 'var(--theme-text-muted)' }}>
      {message}
    </p>
  );
}
