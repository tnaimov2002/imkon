/**
 * Shared skeleton / error / empty states for the Speakers Bureau.
 * Honest states only — no fabricated placeholders that look like real data.
 */
import type { ReactNode } from 'react';
import { AlertTriangle, Users, RefreshCw } from 'lucide-react';

export function SpeakerCardSkeleton() {
  return (
    <div
      className="spk-speaker-card"
      style={{ display: 'flex', gap: '0.75rem' }}
      aria-hidden="true"
    >
      <div className="spk-skeleton" style={{ width: 60, height: 60, borderRadius: '50%' }} />
      <div style={{ flex: 1 }}>
        <div className="spk-skeleton" style={{ height: 16, width: '55%', marginBottom: 8 }} />
        <div className="spk-skeleton" style={{ height: 12, width: '75%', marginBottom: 8 }} />
        <div className="spk-skeleton" style={{ height: 12, width: '40%' }} />
      </div>
    </div>
  );
}

export function SpeakerListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="spk-sr-only">Yuklanmoqda…</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ marginBottom: '0.75rem' }}>
          <SpeakerCardSkeleton />
        </div>
      ))}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function SpeakerErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="spk-state" role="alert">
      <AlertTriangle size={28} aria-hidden="true" style={{ color: '#b91c1c' }} />
      <p className="spk-state-title">{message}</p>
      {onRetry && (
        <button className="spk-btn spk-btn-outline" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> Qayta urinish
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  hint?: string;
  icon?: ReactNode;
}

export function SpeakerEmptyState({ title, hint, icon }: EmptyStateProps) {
  return (
    <div className="spk-state">
      {icon ?? <Users size={28} aria-hidden="true" style={{ color: '#6b7280' }} />}
      <p className="spk-state-title">{title}</p>
      {hint && <p className="spk-state-hint">{hint}</p>}
    </div>
  );
}
