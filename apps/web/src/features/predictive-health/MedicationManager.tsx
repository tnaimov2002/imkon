import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ArrowLeft, Plus, Pencil, Ban, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog, Input, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData, useSupabaseMutation } from '@/hooks/useSupabase';
import { PhAuthGate, PhEmpty, PhError, PhLoading } from './components';
import { PH_VIEWS, type Medication, type MedicationLog } from './types';

interface Props { onBack: () => void; }

const medSchema = z.object({
  name: z.string().min(1).max(120),
  dosage: z.string().max(60).optional(),
  frequency: z.string().max(120).optional(),
});

/* ── Add / edit medication form ── */
function MedForm({
  initial,
  onSaved,
  onClose,
}: {
  initial: Medication | null;
  onSaved: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('predictive-health');
  const { user } = useAuth();
  const { insert, update, loading } = useSupabaseMutation<Medication>(PH_VIEWS.medications);
  const [name, setName] = useState(initial?.name ?? '');
  const [dosage, setDosage] = useState(initial?.dosage ?? '');
  const [frequency, setFrequency] = useState(initial?.frequency ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) { toast.error(t('common.authBody')); return; }
    const parsed = medSchema.safeParse({ name, dosage: dosage || undefined, frequency: frequency || undefined });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string') fe[key] = t('meds.invalidField');
      }
      setErrors(fe);
      return;
    }
    setErrors({});
    const payload = {
      name: parsed.data.name,
      dosage: parsed.data.dosage ?? null,
      frequency: parsed.data.frequency ?? null,
    };
    const row = initial
      ? await update(initial.id, payload)
      : await insert({ ...payload, user_id: user.id, is_active: true });
    if (row) {
      toast.success(initial ? t('meds.updatedToast') : t('meds.addedToast'));
      onSaved();
      onClose();
    } else {
      toast.error(t('common.saveError'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label={t('meds.name')} value={name} onChange={(e) => setName(e.target.value)} error={errors['name']} required />
      <Input label={t('meds.dosage')} value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder={t('meds.dosagePh')} />
      <Input label={t('meds.frequency')} value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder={t('meds.frequencyPh')} />
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading}>{t('common.save')}</Button>
        <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
}

export function MedicationManager({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();

  const meds = useUserData<Medication>(PH_VIEWS.medications, {
    orderBy: { column: 'created_at', ascending: false },
    limit: 100,
  });
  const log = useUserData<MedicationLog>(PH_VIEWS.medicationLog, {
    orderBy: { column: 'taken_at', ascending: false },
    limit: 200,
  });
  const medsMutation = useSupabaseMutation<Medication>(PH_VIEWS.medications);
  const logMutation = useSupabaseMutation<MedicationLog>(PH_VIEWS.medicationLog);

  const formDialog = useDialog();
  const confirmDialog = useDialog();
  const [editing, setEditing] = useState<Medication | null>(null);
  const [toDiscontinue, setToDiscontinue] = useState<Medication | null>(null);
  // Optimistic set of medication ids logged-as-taken this session.
  const [optimisticTaken, setOptimisticTaken] = useState<Set<string>>(new Set());

  const activeMeds = useMemo(() => meds.data.filter((m) => m.is_active), [meds.data]);

  // Adherence: how many distinct active meds have a 'taken' log in last 24h.
  const takenMedIds = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const ids = new Set<string>();
    for (const l of log.data) {
      if (l.status === 'taken' && l.medication_id && l.taken_at && new Date(l.taken_at).getTime() >= cutoff) {
        ids.add(l.medication_id);
      }
    }
    for (const id of optimisticTaken) ids.add(id);
    return ids;
  }, [log.data, optimisticTaken]);

  const adherencePct = activeMeds.length
    ? Math.round((activeMeds.filter((m) => takenMedIds.has(m.id)).length / activeMeds.length) * 100)
    : 0;

  const openAdd = () => { setEditing(null); formDialog.open(); };
  const openEdit = (m: Medication) => { setEditing(m); formDialog.open(); };
  const askDiscontinue = (m: Medication) => { setToDiscontinue(m); confirmDialog.open(); };

  const confirmDiscontinue = async () => {
    if (!toDiscontinue) return;
    const row = await medsMutation.update(toDiscontinue.id, { is_active: false });
    if (row) {
      toast.success(t('meds.discontinuedToast'));
      meds.refetch();
    } else {
      toast.error(t('common.saveError'));
    }
    confirmDialog.close();
    setToDiscontinue(null);
  };

  const markTaken = async (m: Medication) => {
    if (!user?.id) { toast.error(t('common.authBody')); return; }
    // Optimistic update
    setOptimisticTaken((prev) => new Set(prev).add(m.id));
    const row = await logMutation.insert({
      medication_id: m.id,
      user_id: user.id,
      status: 'taken',
      taken_at: new Date().toISOString(),
    });
    if (row) {
      toast.success(t('meds.takenToast', { name: m.name }));
      log.refetch();
    } else {
      // Roll back optimistic state on failure
      setOptimisticTaken((prev) => {
        const next = new Set(prev);
        next.delete(m.id);
        return next;
      });
      toast.error(t('meds.takenError'));
    }
  };

  const busy = meds.loading || log.loading;
  const err = meds.error || log.error;

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('meds.heading')}</h1>
          <p style={{ color: '#6b7280', fontSize: '0.82rem', margin: 0 }}>{t('meds.sub')}</p>
        </div>
        {user && (
          <button type="button" className="ph-btn ph-btn-primary" onClick={openAdd} style={{ fontSize: '0.8rem' }}>
            <Plus size={14} aria-hidden="true" /> {t('meds.add')}
          </button>
        )}
      </div>

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : busy ? (
        <PhLoading rows={4} />
      ) : err ? (
        <PhError message={err} onRetry={() => { meds.refetch(); log.refetch(); }} />
      ) : activeMeds.length === 0 ? (
        <PhEmpty title={t('meds.emptyTitle')} body={t('meds.emptyBody')} />
      ) : (
        <>
          {/* Adherence summary from real log */}
          <div role="status" aria-live="polite" style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{t('meds.adherenceTitle')}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.5rem' }}>
              {t('meds.adherenceBody', { taken: activeMeds.filter((m) => takenMedIds.has(m.id)).length, total: activeMeds.length, pct: adherencePct })}
            </div>
            <div role="img" aria-label={t('meds.adherenceBar', { pct: adherencePct })} style={{ height: 8, background: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
              <div aria-hidden="true" style={{ height: '100%', width: `${adherencePct}%`, background: 'var(--ph-gradient)', borderRadius: 4 }} />
            </div>
          </div>

          {/* Medications list with real actions */}
          <div className="ph-section">
            <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('meds.listTitle')}</h2>
            {activeMeds.map((m) => {
              const taken = takenMedIds.has(m.id);
              return (
                <div key={m.id} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '1.5rem' }} aria-hidden="true">💊</div>
                  <div style={{ flex: 1, minWidth: '140px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>
                      {m.name} {m.dosage && <span style={{ fontWeight: 400, color: '#6b7280' }}>{m.dosage}</span>}
                    </div>
                    {m.frequency && <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{m.frequency}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="ph-btn ph-btn-primary"
                      onClick={() => markTaken(m)}
                      disabled={taken || logMutation.loading}
                      aria-pressed={taken}
                      style={{ padding: '0.3rem 0.8rem', fontSize: '0.75rem', opacity: taken ? 0.7 : 1 }}
                    >
                      <Check size={14} aria-hidden="true" /> {taken ? t('meds.taken') : t('meds.markTaken')}
                    </button>
                    <button type="button" className="ph-icon-btn" onClick={() => openEdit(m)} aria-label={t('meds.editAria', { name: m.name })}>
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className="ph-icon-btn" onClick={() => askDiscontinue(m)} aria-label={t('meds.discontinueAria', { name: m.name })}>
                      <Ban size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add / edit dialog */}
      <Dialog isOpen={formDialog.isOpen} onClose={formDialog.close} title={editing ? t('meds.editTitle') : t('meds.add')}>
        <MedForm initial={editing} onSaved={meds.refetch} onClose={formDialog.close} />
      </Dialog>

      {/* Discontinue confirmation */}
      <Dialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        title={t('meds.discontinueTitle')}
        {...(toDiscontinue ? { description: t('meds.discontinueConfirm', { name: toDiscontinue.name }) } : {})}
      >
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="destructive" onClick={confirmDiscontinue} isLoading={medsMutation.loading}>
            {t('meds.discontinue')}
          </Button>
          <Button type="button" variant="outline" onClick={confirmDialog.close}>{t('common.cancel')}</Button>
        </div>
      </Dialog>
    </div>
  );
}
