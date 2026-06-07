import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Phone, Shield, Heart, Loader2, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import { useDialog } from '@/components/ui';
import { loadSafetyPlan, type SafetyPlanRow } from './mentalHealthApi';
import { SafetyPlanEditor } from './SafetyPlanEditor';

interface Props { onBack: () => void; }

const EMERGENCY_NUMBERS = [
  { num: '1187', labelKey: 'line1187', descKey: 'line1187Desc', color: '#dc2626' },
  { num: '103', labelKey: 'line103', descKey: 'line103Desc', color: '#ea580c' },
  { num: '102', labelKey: 'line102', descKey: 'line102Desc', color: '#2563eb' },
  { num: '104', labelKey: 'line104', descKey: 'line104Desc', color: '#d97706' },
];

const PLAN_FIELDS: { key: keyof SafetyPlanRow; labelKey: string }[] = [
  { key: 'warning_signs', labelKey: 'warning_signs' },
  { key: 'coping_strategies', labelKey: 'coping_strategies' },
  { key: 'reasons_for_living', labelKey: 'reasons_for_living' },
  { key: 'people_to_contact', labelKey: 'people_to_contact' },
  { key: 'professional_contacts', labelKey: 'professional_contacts' },
  { key: 'environment_safety', labelKey: 'environment_safety' },
];

function fieldValues(plan: SafetyPlanRow, key: keyof SafetyPlanRow): string[] {
  const value = plan[key];
  if (Array.isArray(value)) return value as string[];
  if (value && typeof value === 'object' && 'entries' in value) {
    return (value as { entries?: string[] }).entries ?? [];
  }
  return [];
}

export function CrisisResources({ onBack }: Props) {
  const { t, i18n } = useTranslation('mental-health');
  const { user } = useAuth();
  const editor = useDialog();
  const [plan, setPlan] = useState<SafetyPlanRow | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  const fetchPlan = useCallback(async () => {
    if (!user?.id) return;
    setLoadingPlan(true);
    const { data } = await loadSafetyPlan(user.id);
    setPlan(data);
    setLoadingPlan(false);
  }, [user?.id]);

  useEffect(() => {
    void fetchPlan();
  }, [fetchPlan]);

  const lastReviewed = plan?.last_reviewed
    ? new Date(plan.last_reviewed).toLocaleDateString(i18n.language)
    : null;

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      {/* Immediate help */}
      <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)', borderRadius: '20px', padding: '2rem', color: 'white', marginBottom: '1.5rem', textAlign: 'center' }}>
        <h1 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: '0.5rem' }}>{t('crisisPage.title')}</h1>
        <p style={{ fontSize: '0.9rem', opacity: 0.95, marginBottom: '1.25rem' }}>{t('crisisPage.subtitle')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="tel:1187" style={{ background: 'white', color: '#b91c1c', padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: 800, fontSize: '1.1rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: 48 }}>
            <Phone size={18} aria-hidden="true" /> 1187
          </a>
          <a href="tel:103" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: 700, fontSize: '1rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: 48, border: '1.5px solid rgba(255,255,255,0.4)' }}>
            <Phone size={16} aria-hidden="true" /> {t('crisisBar.ambulance')}
          </a>
        </div>
      </div>

      {/* All emergency numbers */}
      <div className="mh-section">
        <h2 className="mh-section-title">{t('crisisPage.numbersHeading')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {EMERGENCY_NUMBERS.map((e) => (
            <a key={e.num} href={`tel:${e.num}`} className="mh-emergency-link" style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', textDecoration: 'none', display: 'block', textAlign: 'center', minHeight: 44 }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: e.color, marginBottom: '0.2rem' }}>{e.num}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{t(`crisisPage.${e.labelKey}`)}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t(`crisisPage.${e.descKey}`)}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Safety Plan — real editor + persisted view */}
      <div className="mh-section">
        <h2 className="mh-section-title">{t('safetyPlan.heading')}</h2>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>{t('safetyPlan.intro')}</p>

          {loadingPlan && (
            <div role="status" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', color: '#6b7280', fontSize: '0.8rem' }}>
              <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" /> {t('common.loading')}
            </div>
          )}

          {!loadingPlan && plan && (
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', color: '#065f46', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                <CheckCircle2 size={15} aria-hidden="true" />
                {lastReviewed && <span>{t('safetyPlan.lastReviewed', { date: lastReviewed })}</span>}
              </div>
              {PLAN_FIELDS.map(({ key, labelKey }) => {
                const values = fieldValues(plan, key);
                if (values.length === 0) return null;
                return (
                  <div key={key} style={{ padding: '0.6rem 0', borderBottom: '1px solid #f9fafb' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#111827', marginBottom: '0.2rem' }}>{t(`safetyPlan.fields.${labelKey}`)}</div>
                    <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.78rem', color: '#6b7280' }}>
                      {values.map((v, idx) => <li key={idx}>{v}</li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {!loadingPlan && !plan && PLAN_FIELDS.map(({ key, labelKey }, i) => (
            <div key={key} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.6rem 0', borderBottom: '1px solid #f9fafb' }}>
              <div aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{i + 1}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{t(`safetyPlan.fields.${labelKey}`)}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{t(`safetyPlan.fields.${labelKey}_hint`)}</div>
              </div>
            </div>
          ))}

          <button className="mh-btn mh-btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={editor.open} disabled={loadingPlan}>
            <Shield size={14} aria-hidden="true" /> {plan ? t('safetyPlan.edit') : t('safetyPlan.create')}
          </button>
        </div>
      </div>

      {/* For loved ones */}
      <div className="mh-section">
        <h2 className="mh-section-title">{t('crisisPage.lovedOnes')}</h2>
        <div style={{ background: '#f5f3ff', borderRadius: '14px', padding: '1rem', border: '1px solid #ddd6fe' }}>
          {['tip1', 'tip2', 'tip3', 'tip4', 'tip5'].map((tip) => (
            <div key={tip} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.4rem 0' }}>
              <Heart size={13} style={{ color: '#7c3aed', flexShrink: 0 }} aria-hidden="true" />
              <span style={{ fontSize: '0.82rem', color: '#374151' }}>{t(`crisisPage.${tip}`)}</span>
            </div>
          ))}
        </div>
      </div>

      <SafetyPlanEditor
        key={plan?.id ?? 'new'}
        isOpen={editor.isOpen}
        onClose={editor.close}
        existing={plan}
        onSaved={setPlan}
      />
    </div>
  );
}
