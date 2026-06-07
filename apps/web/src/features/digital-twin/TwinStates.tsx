/**
 * Shared presentational helpers for the Digital Twin feature:
 *  - TwinSwitch: accessible role="switch" toggle (keyboard + aria-checked).
 *  - TwinNotice: honest empty / error / backend-missing state cards.
 * Purely presentational; no data access here.
 */
import type { ReactNode } from 'react';

interface TwinSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
  describedById?: string;
}

export function TwinSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  describedById,
}: TwinSwitchProps) {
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
      className="twin-switch"
      data-checked={checked}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        background: checked ? '#0d9488' : '#9ca3af',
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

interface TwinNoticeProps {
  icon?: string;
  title: string;
  body: string;
  tone?: 'neutral' | 'info' | 'error';
  children?: ReactNode;
}

const TONE_STYLES: Record<NonNullable<TwinNoticeProps['tone']>, { bg: string; border: string; color: string }> = {
  neutral: { bg: '#ffffff', border: '#e5e7eb', color: '#374151' },
  info: { bg: '#f0fdfa', border: '#99f6e4', color: '#115e59' },
  error: { bg: '#fef2f2', border: '#fecaca', color: '#991b1b' },
};

export function TwinNotice({ icon, title, body, tone = 'neutral', children }: TwinNoticeProps) {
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
