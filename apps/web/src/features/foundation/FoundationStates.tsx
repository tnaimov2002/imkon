/**
 * Shared loading / error / empty states for the Foundation feature.
 * Accessible: spinner is aria-hidden, the announce text is via aria-live in the
 * consuming container.
 */
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

interface LoadingProps {
  label: string;
}
export function FoundationLoading({ label }: LoadingProps) {
  return (
    <div className="fnd-state" role="status">
      <Loader2 className="fnd-state__spinner" size={32} aria-hidden="true" />
      <p className="fnd-state__text">{label}</p>
    </div>
  );
}

interface ErrorProps {
  title: string;
  retryLabel: string;
  onRetry: () => void;
}
export function FoundationError({ title, retryLabel, onRetry }: ErrorProps) {
  return (
    <div className="fnd-state">
      <AlertCircle className="fnd-state__icon fnd-state__icon--error" size={40} aria-hidden="true" />
      <p className="fnd-state__text">{title}</p>
      <button type="button" className="fnd-btn fnd-btn-outline" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}

interface EmptyProps {
  title: string;
  hint?: string;
}
export function FoundationEmpty({ title, hint }: EmptyProps) {
  return (
    <div className="fnd-state">
      <Inbox className="fnd-state__icon" size={40} aria-hidden="true" />
      <p className="fnd-state__text">{title}</p>
      {hint ? <p className="fnd-state__hint">{hint}</p> : null}
    </div>
  );
}
