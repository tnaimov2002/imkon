/**
 * Tier 2 — operator/coordinator dashboard. SHIPPED DISABLED and per-region
 * gated: until a region has a real, staffed, trained, consenting on-call rota
 * (emergency_region_config.tier2_enabled = true), this shows an honest
 * "not active" state. Only an explicit responder accept may ever make the UI
 * say "[Name] is responding" — that path lives in the responder view, not here.
 */
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';
import { useRegionConfig } from './useEmergency';
import './emergency.css';

export function EmergencyOperatorDashboard() {
  const { t } = useTranslation('emergency');
  const config = useRegionConfig();
  const enabled = config?.tier2_enabled === true;

  return (
    <div className="em-operator" style={{ maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--theme-text, #111827)', margin: '0 0 1rem' }}>{t('operator.title')}</h1>

      {!enabled ? (
        <div role="status" style={{ background: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: '16px', padding: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <ShieldAlert className="h-6 w-6 shrink-0" style={{ color: '#c2410c' }} aria-hidden="true" />
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#9a3412', margin: 0 }}>{t('operator.disabledTitle')}</h2>
            <p style={{ fontSize: '0.85rem', color: '#c2410c', margin: '0.35rem 0 0', lineHeight: 1.55 }}>{t('operator.disabledBody')}</p>
          </div>
        </div>
      ) : (
        // Forward-compatible: when a region is genuinely staffed, the live queue
        // (claim / assign / acknowledge / resolve) renders here.
        <div role="status" style={{ background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: '16px', padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>
          {t('operator.queueEmpty')}
        </div>
      )}
    </div>
  );
}
