import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ArrowLeft, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog, Input, Select, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData, useSupabaseMutation } from '@/hooks/useSupabase';
import { PhAuthGate, PhEmpty, PhError, PhLoading } from './components';
import { PH_VIEWS, type VitalRecord, type VitalType } from './types';

interface Props { onBack: () => void; }

const VITAL_TYPES: VitalType[] = ['heart_rate', 'blood_pressure', 'oxygen', 'temperature', 'weight', 'glucose'];
const VITAL_ICON: Record<string, string> = {
  heart_rate: '❤️', blood_pressure: '🩸', oxygen: '🫁', temperature: '🌡️', weight: '⚖️', glucose: '💧',
};
const DEFAULT_UNIT: Record<VitalType, string> = {
  heart_rate: 'bpm', blood_pressure: 'mmHg', oxygen: '%', temperature: '°C', weight: 'kg', glucose: 'mmol/L',
};

const readingSchema = z.object({
  vital_type: z.enum(['heart_rate', 'blood_pressure', 'oxygen', 'temperature', 'weight', 'glucose']),
  value: z.coerce.number().finite().positive(),
  unit: z.string().min(1).max(16),
  secondary_value: z.coerce.number().finite().positive().optional(),
  recorded_at: z.string().min(1),
});

function nowLocalInput(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

/* ── Add reading form ── */
function AddReadingForm({ onAdded, onClose }: { onAdded: () => void; onClose: () => void }) {
  const { t } = useTranslation('predictive-health');
  const { user } = useAuth();
  const { insert, loading } = useSupabaseMutation<VitalRecord>(PH_VIEWS.vitals);
  const [vitalType, setVitalType] = useState<VitalType>('heart_rate');
  const [value, setValue] = useState('');
  const [secondary, setSecondary] = useState('');
  const [unit, setUnit] = useState(DEFAULT_UNIT.heart_rate);
  const [measuredAt, setMeasuredAt] = useState(nowLocalInput);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isBp = vitalType === 'blood_pressure';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) { toast.error(t('common.authBody')); return; }
    const parsed = readingSchema.safeParse({
      vital_type: vitalType,
      value,
      unit,
      ...(isBp && secondary ? { secondary_value: secondary } : {}),
      recorded_at: measuredAt,
    });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string') fieldErrors[key] = t('vitals.invalidField');
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    const row = await insert({
      user_id: user.id,
      vital_type: parsed.data.vital_type,
      value: parsed.data.value,
      unit: parsed.data.unit,
      secondary_value: isBp && parsed.data.secondary_value ? parsed.data.secondary_value : null,
      source: 'manual',
      recorded_at: new Date(parsed.data.recorded_at).toISOString(),
    });
    if (row) {
      toast.success(t('vitals.addedToast'));
      onAdded();
      onClose();
    } else {
      toast.error(t('common.saveError'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Select
        label={t('vitals.type')}
        value={vitalType}
        onChange={(e) => {
          const v = e.target.value as VitalType;
          setVitalType(v);
          setUnit(DEFAULT_UNIT[v]);
        }}
        options={VITAL_TYPES.map((vt) => ({ value: vt, label: t(`vitals.types.${vt}`) }))}
        required
      />
      <Input
        label={t(isBp ? 'vitals.systolic' : 'vitals.value')}
        type="number"
        step="any"
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={errors['value']}
        required
      />
      {isBp && (
        <Input
          label={t('vitals.diastolic')}
          type="number"
          step="any"
          inputMode="decimal"
          value={secondary}
          onChange={(e) => setSecondary(e.target.value)}
          error={errors['secondary_value']}
        />
      )}
      <Input
        label={t('vitals.unit')}
        value={unit}
        onChange={(e) => setUnit(e.target.value)}
        error={errors['unit']}
        required
      />
      <Input
        label={t('vitals.measuredAt')}
        type="datetime-local"
        value={measuredAt}
        onChange={(e) => setMeasuredAt(e.target.value)}
        error={errors['recorded_at']}
        required
      />
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading}>{t('common.save')}</Button>
        <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
}

export function HealthDashboard({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();
  const dialog = useDialog();
  const { data, loading, error, refetch } = useUserData<VitalRecord>(PH_VIEWS.vitals, {
    orderBy: { column: 'recorded_at', ascending: false },
    limit: 200,
  });

  // Latest reading per vital type (rows are already newest-first).
  const latestByType = useMemo(() => {
    const map = new Map<string, VitalRecord>();
    for (const r of data) {
      if (!map.has(r.vital_type)) map.set(r.vital_type, r);
    }
    return map;
  }, [data]);

  // Last up-to-7 heart-rate readings, oldest→newest, for the chart.
  const heartSeries = useMemo(
    () =>
      data
        .filter((r) => r.vital_type === 'heart_rate')
        .slice(0, 7)
        .reverse(),
    [data],
  );
  const heartMax = heartSeries.length ? Math.max(...heartSeries.map((r) => r.value)) : 0;

  const formatValue = (r: VitalRecord): string =>
    r.vital_type === 'blood_pressure' && r.secondary_value !== null
      ? `${r.value}/${r.secondary_value}`
      : `${r.value}`;

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('dashboardScreen.heading')}</h1>
          <p style={{ color: '#6b7280', fontSize: '0.82rem', margin: 0 }}>{t('dashboardScreen.sub')}</p>
        </div>
        {user && (
          <button type="button" className="ph-btn ph-btn-primary" onClick={dialog.open} style={{ fontSize: '0.8rem' }}>
            <Plus size={14} aria-hidden="true" /> {t('vitals.add')}
          </button>
        )}
      </div>

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : loading ? (
        <PhLoading rows={4} />
      ) : error ? (
        <PhError message={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <PhEmpty title={t('vitals.emptyTitle')} body={t('vitals.emptyBody')} />
      ) : (
        <>
          {/* Vitals grid (latest per type) */}
          <div className="ph-section">
            <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('vitals.section')}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.6rem' }}>
              {VITAL_TYPES.filter((vt) => latestByType.has(vt)).map((vt) => {
                const r = latestByType.get(vt)!;
                return (
                  <div key={vt} className="ph-vital">
                    <div className="ph-vital-icon" style={{ background: '#f1f5f9' }} aria-hidden="true">{VITAL_ICON[vt]}</div>
                    <div style={{ flex: 1 }}>
                      <div className="ph-vital-label">{t(`vitals.types.${vt}`)}</div>
                      <div className="ph-vital-value">
                        {formatValue(r)} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#9ca3af' }}>{r.unit}</span>
                      </div>
                      <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>
                        {t('vitals.recordedAt', { date: new Date(r.recorded_at).toLocaleString() })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly heart rate chart (real rows) with accessible table alt */}
          {heartSeries.length > 0 && (
            <div className="ph-section">
              <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('vitals.heartChart')}</h2>
              <div
                className="ph-chart"
                role="img"
                aria-label={t('vitals.chartLabel', {
                  count: heartSeries.length,
                  min: Math.min(...heartSeries.map((r) => r.value)),
                  max: heartMax,
                })}
              >
                {heartSeries.map((r) => (
                  <div key={r.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '0.2rem' }}>
                    <div style={{ fontSize: '0.6rem', color: '#6b7280' }}>{r.value}</div>
                    <div
                      className="ph-chart-bar"
                      aria-hidden="true"
                      style={{ height: `${heartMax ? (r.value / heartMax) * 120 : 0}px`, background: 'var(--ph-gradient)', width: '100%' }}
                    />
                    <div style={{ fontSize: '0.55rem', color: '#9ca3af' }}>
                      {new Date(r.recorded_at).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                    </div>
                  </div>
                ))}
              </div>
              {/* Visually-hidden data table alternative for screen readers */}
              <table className="sr-only">
                <caption>{t('vitals.heartChart')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('vitals.measuredAt')}</th>
                    <th scope="col">{t('vitals.types.heart_rate')}</th>
                  </tr>
                </thead>
                <tbody>
                  {heartSeries.map((r) => (
                    <tr key={r.id}>
                      <td>{new Date(r.recorded_at).toLocaleString()}</td>
                      <td>{r.value} {r.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Dialog isOpen={dialog.isOpen} onClose={dialog.close} title={t('vitals.add')} description={t('vitals.addDesc')}>
        <AddReadingForm onAdded={refetch} onClose={dialog.close} />
      </Dialog>
    </div>
  );
}
