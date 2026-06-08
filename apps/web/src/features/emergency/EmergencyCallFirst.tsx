/**
 * Tier 0 — the always-visible, always-first action: call REAL emergency
 * services. IMKON never inserts itself between the user and real responders.
 * Shown on the beacon, on success, and on failure alike.
 */
import { useTranslation } from 'react-i18next';
import { Phone } from 'lucide-react';

/** Real national numbers (one source of truth). 1187 = mental-health line. */
const REAL_NUMBERS = [
  { number: '103', key: 'ambulance' },
  { number: '102', key: 'police' },
  { number: '101', key: 'fire' },
  { number: '1050', key: 'mes' },
  { number: '1187', key: 'mentalHealth' },
] as const;

export function EmergencyCallFirst({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation('emergency');
  return (
    <section
      className="em-callfirst"
      aria-labelledby="em-callfirst-title"
      style={{
        border: '2px solid #b00020',
        background: '#fff5f5',
        borderRadius: '16px',
        padding: compact ? '0.9rem 1rem' : '1.25rem',
        marginBottom: '1rem',
      }}
    >
      <h2 id="em-callfirst-title" style={{ fontSize: compact ? '1rem' : '1.15rem', fontWeight: 800, color: '#7f1020', margin: 0 }}>
        {t('callFirst.title')}
      </h2>
      {!compact && (
        <p style={{ fontSize: '0.85rem', color: '#7f1020', margin: '0.35rem 0 0.75rem', lineHeight: 1.5 }}>
          {t('callFirst.subtitle')}
        </p>
      )}
      <ul className="em-callfirst-list" style={{ listStyle: 'none', margin: compact ? '0.5rem 0 0' : 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
        {REAL_NUMBERS.map((n) => (
          <li key={n.number}>
            <a
              href={`tel:${n.number}`}
              className="em-call-link"
              aria-label={`${t('callFirst.callNow')} ${n.number} — ${t(`callFirst.numbers.${n.key}`)}`}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                minHeight: '52px', padding: '0.6rem 0.9rem', borderRadius: '12px',
                background: '#b00020', color: '#fff', fontWeight: 700, textDecoration: 'none',
              }}
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span style={{ fontSize: '1.1rem', fontVariantNumeric: 'tabular-nums' }}>{n.number}</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.95 }}>{t(`callFirst.numbers.${n.key}`)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
