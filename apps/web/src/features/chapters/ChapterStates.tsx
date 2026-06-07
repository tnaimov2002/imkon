/**
 * Shared loading / error / empty states for the Chapters feature.
 */
import { AlertCircle, MapPin, Loader2 } from 'lucide-react';

export function ChapterLoading({ label }: { label: string }) {
  return (
    <div className="chp-state" role="status">
      <Loader2 className="chp-state__spinner" size={32} aria-hidden="true" />
      <p className="chp-state__text">{label}</p>
    </div>
  );
}

export function ChapterError({
  title,
  retryLabel,
  onRetry,
}: {
  title: string;
  retryLabel: string;
  onRetry: () => void;
}) {
  return (
    <div className="chp-state">
      <AlertCircle className="chp-state__icon chp-state__icon--error" size={40} aria-hidden="true" />
      <p className="chp-state__text">{title}</p>
      <button type="button" className="chp-btn chp-btn-outline" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}

export function ChapterEmpty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="chp-state">
      <MapPin className="chp-state__icon" size={40} aria-hidden="true" />
      <p className="chp-state__text">{title}</p>
      {hint ? <p className="chp-state__hint">{hint}</p> : null}
    </div>
  );
}
