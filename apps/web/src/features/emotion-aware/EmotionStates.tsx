/**
 * Shared presentational helpers for the Emotion-Aware feature:
 *  - EmoSwitch: an accessible role="switch" toggle (keyboard + aria-checked).
 *  - EmoNotice: honest empty / error / backend-missing state cards.
 * Purely presentational; no data access here.
 */
import type { ReactNode } from 'react';

interface EmoSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Accessible label describing what the switch controls. */
  label: string;
  disabled?: boolean;
  /** Optional id so an external <label> / description can reference it. */
  id?: string;
  describedById?: string;
}

/**
 * Accessible toggle. Uses a real <button role="switch"> with aria-checked,
 * so screen readers announce on/off and keyboard users can toggle with
 * Space/Enter. Track/thumb are styled inline to match the feature palette.
 */
export function EmoSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  describedById,
}: EmoSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      {...(id ? { id } : {})}
      {...(describedById ? { 'aria-describedby': describedById } : {})}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="emo-switch"
      data-checked={checked}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        background: checked ? '#10b981' : '#9ca3af',
        position: 'relative',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        flexShrink: 0,
        transition: 'background 0.2s',
        padding: 0,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 3,
          left: checked ? 23 : 3,
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: 'white',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}
      />
    </button>
  );
}

interface EmoNoticeProps {
  icon?: string;
  title: string;
  body: string;
  tone?: 'neutral' | 'info' | 'error';
  children?: ReactNode;
}

const TONE_STYLES: Record<NonNullable<EmoNoticeProps['tone']>, { bg: string; border: string; color: string }> = {
  neutral: { bg: '#ffffff', border: '#e5e7eb', color: '#374151' },
  info: { bg: '#f5f3ff', border: '#ddd6fe', color: '#5b21b6' },
  error: { bg: '#fef2f2', border: '#fecaca', color: '#991b1b' },
};

/** Honest empty / error / backend-missing card with strong-contrast text. */
export function EmoNotice({ icon, title, body, tone = 'neutral', children }: EmoNoticeProps) {
  const s = TONE_STYLES[tone];
  return (
    <div
      style={{
        background: s.bg,
        border: `1.5px solid ${s.border}`,
        borderRadius: 16,
        padding: '1.5rem',
        textAlign: 'center',
      }}
    >
      {icon && <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }} aria-hidden="true">{icon}</div>}
      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827', marginBottom: '0.4rem' }}>{title}</h3>
      <p style={{ fontSize: '0.85rem', color: s.color, lineHeight: 1.6, maxWidth: 460, margin: '0 auto' }}>{body}</p>
      {children}
    </div>
  );
}
