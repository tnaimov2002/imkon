/**
 * Informed-consent disclosure: states plainly what emergency alerts do and —
 * crucially — what they do NOT do. No emergency promise is made.
 */
import { useTranslation } from 'react-i18next';
import { Info, Check, X } from 'lucide-react';

export function EmergencyConsent() {
  const { t } = useTranslation('emergency');
  return (
    <details className="em-consent" style={{ marginTop: '1rem', border: '1.5px solid #e5e7eb', borderRadius: '14px', background: '#f9fafb' }}>
      <summary style={{ cursor: 'pointer', listStyle: 'none', padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: '#374151', minHeight: '44px' }}>
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('consent.title')}
      </summary>
      <div style={{ padding: '0 1rem 1rem' }}>
        <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#065f46', margin: '0.4rem 0 0.3rem' }}>{t('consent.doesTitle')}</p>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          {['does1', 'does2', 'does3'].map((k) => (
            <li key={k} style={{ fontSize: '0.82rem', color: '#374151', listStyle: 'none', display: 'flex', gap: '0.4rem' }}>
              <Check className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" /> {t(`consent.${k}`)}
            </li>
          ))}
        </ul>
        <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#991b1b', margin: '0.75rem 0 0.3rem' }}>{t('consent.doesNotTitle')}</p>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          {['doesNot1', 'doesNot2', 'doesNot3'].map((k) => (
            <li key={k} style={{ fontSize: '0.82rem', color: '#374151', listStyle: 'none', display: 'flex', gap: '0.4rem' }}>
              <X className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" /> {t(`consent.${k}`)}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
