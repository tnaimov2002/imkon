import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ArrowLeft, Bluetooth, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog, Input, Select, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData, useSupabaseMutation } from '@/hooks/useSupabase';
import { PhAuthGate, PhEmpty, PhError, PhLoading } from './components';
import { PH_VIEWS, type WearableDevice } from './types';

interface Props { onBack: () => void; }

const DEVICE_TYPES = ['fitness_tracker', 'blood_pressure', 'glucometer', 'smart_scale', 'smartwatch', 'other'] as const;

const deviceSchema = z.object({
  device_name: z.string().min(1).max(80),
  device_type: z.enum(DEVICE_TYPES),
  brand: z.string().max(60).optional(),
});

/* ── Static compatibility reference (informational, not user data) ── */
const COMPATIBLE = [
  { brand: 'Apple', devices: ['Apple Watch Series 5+', 'AirPods Pro'], emoji: '🍏' },
  { brand: 'Samsung', devices: ['Galaxy Watch 4+', 'Galaxy Fit 2+'], emoji: '📱' },
  { brand: 'Xiaomi', devices: ['Mi Band 7+', 'Mi Watch S1+'], emoji: '🔴' },
  { brand: 'Huawei', devices: ['Watch GT 3+', 'Band 8'], emoji: '🟡' },
];

function PairForm({ onPaired, onClose }: { onPaired: () => void; onClose: () => void }) {
  const { t } = useTranslation('predictive-health');
  const { user } = useAuth();
  const { insert, loading } = useSupabaseMutation<WearableDevice>(PH_VIEWS.devices);
  const [name, setName] = useState('');
  const [type, setType] = useState<(typeof DEVICE_TYPES)[number]>('fitness_tracker');
  const [brand, setBrand] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) { toast.error(t('common.authBody')); return; }
    const parsed = deviceSchema.safeParse({ device_name: name, device_type: type, brand: brand || undefined });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string') fe[key] = t('wearables.invalidField');
      }
      setErrors(fe);
      return;
    }
    setErrors({});
    const row = await insert({
      user_id: user.id,
      device_name: parsed.data.device_name,
      device_type: parsed.data.device_type,
      brand: parsed.data.brand ?? null,
      // Honest status: registration only. Live sync is not yet integrated, so
      // we never display fabricated battery/last-sync data.
      connection_status: 'pending',
      battery_level: null,
      last_sync_at: null,
    });
    if (row) {
      toast.success(t('wearables.pairedToast'));
      onPaired();
      onClose();
    } else {
      toast.error(t('common.saveError'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label={t('wearables.deviceName')} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('wearables.deviceNamePh')} error={errors['device_name']} required />
      <Select
        label={t('wearables.deviceType')}
        value={type}
        onChange={(e) => setType(e.target.value as (typeof DEVICE_TYPES)[number])}
        options={DEVICE_TYPES.map((dt) => ({ value: dt, label: t(`wearables.types.${dt}`) }))}
        required
      />
      <Input label={t('wearables.brand')} value={brand} onChange={(e) => setBrand(e.target.value)} placeholder={t('wearables.brandPh')} />
      <p style={{ fontSize: '0.74rem', color: '#1e40af', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '0.6rem 0.8rem' }}>
        {t('wearables.pairNote')}
      </p>
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading}>{t('wearables.pair')}</Button>
        <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
}

export function WearableSync({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();
  const { data, loading, error, refetch } = useUserData<WearableDevice>(PH_VIEWS.devices, {
    orderBy: { column: 'created_at', ascending: false },
    limit: 50,
  });
  const mutation = useSupabaseMutation<WearableDevice>(PH_VIEWS.devices);
  const pairDialog = useDialog();
  const confirmDialog = useDialog();
  const [toRemove, setToRemove] = useState<WearableDevice | null>(null);

  const statusLabel = (s: string): string =>
    s === 'connected' ? t('wearables.statusConnected') : s === 'pending' ? t('wearables.statusPending') : t('wearables.statusDisconnected');

  const askRemove = (d: WearableDevice) => { setToRemove(d); confirmDialog.open(); };
  const confirmRemove = async () => {
    if (!toRemove) return;
    const ok = await mutation.remove(toRemove.id);
    if (ok) {
      toast.success(t('wearables.removedToast'));
      refetch();
    } else {
      toast.error(t('common.saveError'));
    }
    confirmDialog.close();
    setToRemove(null);
  };

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('wearables.heading')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('wearables.sub')}</p>

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : (
        <div className="ph-section">
          <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('wearables.paired')}</h2>
          {loading ? (
            <PhLoading rows={2} />
          ) : error ? (
            <PhError message={error} onRetry={refetch} />
          ) : data.length === 0 ? (
            <PhEmpty title={t('wearables.emptyTitle')} body={t('wearables.emptyBody')} />
          ) : (
            data.map((d) => (
              <div key={d.id} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '1.8rem' }} aria-hidden="true">⌚</div>
                <div style={{ flex: 1, minWidth: '160px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{d.device_name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                    {d.device_type ? t(`wearables.types.${d.device_type}`, { defaultValue: d.device_type }) : ''}
                    {d.brand ? ` · ${d.brand}` : ''}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#1e40af', marginTop: '0.2rem' }}>{t('wearables.syncPending')}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="ph-badge" style={{ background: '#f1f5f9', color: '#334155', border: 'none' }}>{statusLabel(d.connection_status)}</span>
                  <button type="button" className="ph-icon-btn" onClick={() => askRemove(d)} aria-label={t('wearables.removeAria', { name: d.device_name })}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
          <button type="button" className="ph-btn ph-btn-primary" onClick={pairDialog.open} style={{ width: '100%' }}>
            <Bluetooth size={14} aria-hidden="true" /> {t('wearables.addDevice')}
          </button>
        </div>
      )}

      {/* Compatibility reference (informational) */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('wearables.compatible')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.6rem' }}>
          {COMPATIBLE.map((c) => (
            <div key={c.brand} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '1.1rem' }} aria-hidden="true">{c.emoji}</span>
                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{c.brand}</span>
              </div>
              {c.devices.map((d) => <div key={d} style={{ fontSize: '0.72rem', color: '#6b7280' }}>• {d}</div>)}
            </div>
          ))}
        </div>
      </div>

      <Dialog isOpen={pairDialog.isOpen} onClose={pairDialog.close} title={t('wearables.addDevice')} description={t('wearables.addDesc')}>
        <PairForm onPaired={refetch} onClose={pairDialog.close} />
      </Dialog>

      <Dialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        title={t('wearables.removeTitle')}
        {...(toRemove ? { description: t('wearables.removeConfirm', { name: toRemove.device_name }) } : {})}
      >
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="destructive" onClick={confirmRemove} isLoading={mutation.loading}>{t('wearables.remove')}</Button>
          <Button type="button" variant="outline" onClick={confirmDialog.close}>{t('common.cancel')}</Button>
        </div>
      </Dialog>
    </div>
  );
}
