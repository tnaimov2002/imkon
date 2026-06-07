import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ArrowLeft, Calendar, Clock, MapPin, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog, Input, Button } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData, useSupabaseMutation } from '@/hooks/useSupabase';
import { PhAuthGate, PhEmpty, PhError, PhLoading } from './components';
import { PH_VIEWS, type Appointment } from './types';

interface Props { onBack: () => void; }

const apptSchema = z.object({
  doctor_name: z.string().min(1).max(120),
  specialty: z.string().max(80).optional(),
  appointment_date: z.string().min(1),
  location: z.string().max(160).optional(),
  notes: z.string().max(500).optional(),
});

function nowLocalInput(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

function BookForm({ onBooked, onClose }: { onBooked: () => void; onClose: () => void }) {
  const { t } = useTranslation('predictive-health');
  const { user } = useAuth();
  const { insert, loading } = useSupabaseMutation<Appointment>(PH_VIEWS.appointments);
  const [doctor, setDoctor] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [date, setDate] = useState(nowLocalInput);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) { toast.error(t('common.authBody')); return; }
    const parsed = apptSchema.safeParse({
      doctor_name: doctor,
      specialty: specialty || undefined,
      appointment_date: date,
      location: location || undefined,
      notes: notes || undefined,
    });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string') fe[key] = t('appts.invalidField');
      }
      setErrors(fe);
      return;
    }
    setErrors({});
    const row = await insert({
      user_id: user.id,
      doctor_name: parsed.data.doctor_name,
      specialty: parsed.data.specialty ?? null,
      appointment_date: new Date(parsed.data.appointment_date).toISOString(),
      location: parsed.data.location ?? null,
      notes: parsed.data.notes ?? null,
      status: 'pending',
    });
    if (row) {
      toast.success(t('appts.bookedToast'));
      onBooked();
      onClose();
    } else {
      toast.error(t('common.saveError'));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label={t('appts.doctor')} value={doctor} onChange={(e) => setDoctor(e.target.value)} error={errors['doctor_name']} required />
      <Input label={t('appts.specialty')} value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder={t('appts.specialtyPh')} />
      <Input label={t('appts.date')} type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} error={errors['appointment_date']} required />
      <Input label={t('appts.location')} value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('appts.locationPh')} />
      <Input label={t('appts.notes')} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('appts.notesPh')} />
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading}>{t('appts.book')}</Button>
        <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
      </div>
    </form>
  );
}

export function AppointmentScheduler({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();
  const { data, loading, error, refetch } = useUserData<Appointment>(PH_VIEWS.appointments, {
    orderBy: { column: 'appointment_date', ascending: true },
    limit: 100,
  });
  const mutation = useSupabaseMutation<Appointment>(PH_VIEWS.appointments);
  const bookDialog = useDialog();
  const confirmDialog = useDialog();
  const [toCancel, setToCancel] = useState<Appointment | null>(null);

  // Upcoming = not cancelled and date in the future (or no date set).
  const upcoming = useMemo(
    () =>
      data.filter(
        (a) =>
          a.status !== 'cancelled' &&
          (!a.appointment_date || new Date(a.appointment_date).getTime() >= Date.now() - 60 * 60 * 1000),
      ),
    [data],
  );

  const statusLabel = (s: string): string =>
    s === 'confirmed' ? t('appts.statusConfirmed') : s === 'completed' ? t('appts.statusCompleted') : s === 'cancelled' ? t('appts.statusCancelled') : t('appts.statusPending');

  const askCancel = (a: Appointment) => { setToCancel(a); confirmDialog.open(); };
  const confirmCancel = async () => {
    if (!toCancel) return;
    const row = await mutation.update(toCancel.id, { status: 'cancelled' });
    if (row) {
      toast.success(t('appts.cancelledToast'));
      refetch();
    } else {
      toast.error(t('common.saveError'));
    }
    confirmDialog.close();
    setToCancel(null);
  };

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('appts.heading')}</h1>
          <p style={{ color: '#6b7280', fontSize: '0.82rem', margin: 0 }}>{t('appts.sub')}</p>
        </div>
        {user && (
          <button type="button" className="ph-btn ph-btn-primary" onClick={bookDialog.open} style={{ fontSize: '0.8rem' }}>
            <Plus size={14} aria-hidden="true" /> {t('appts.book')}
          </button>
        )}
      </div>

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : loading ? (
        <PhLoading rows={3} />
      ) : error ? (
        <PhError message={error} onRetry={refetch} />
      ) : upcoming.length === 0 ? (
        <PhEmpty title={t('appts.emptyTitle')} body={t('appts.emptyBody')} />
      ) : (
        <div className="ph-section">
          <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('appts.upcoming')}</h2>
          {upcoming.map((a) => (
            <div key={a.id} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--ph-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }} aria-hidden="true">🩺</div>
              <div style={{ flex: 1, minWidth: '160px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{a.doctor_name}</div>
                {a.specialty && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{a.specialty}</div>}
                <div style={{ fontSize: '0.72rem', color: '#6b7280', display: 'flex', gap: '0.75rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                  {a.appointment_date && (
                    <span><Calendar size={11} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" /> {new Date(a.appointment_date).toLocaleString()}</span>
                  )}
                  {a.location && (
                    <span><MapPin size={11} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" /> {a.location}</span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span className="ph-badge" style={{ background: '#f1f5f9', color: '#334155', border: 'none' }}>{statusLabel(a.status)}</span>
                <button type="button" className="ph-icon-btn" onClick={() => askCancel(a)} aria-label={t('appts.cancelAria', { doctor: a.doctor_name })}>
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reference: common specialties for booking */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>
          <Clock size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.3rem' }} aria-hidden="true" />
          {t('appts.specialtiesTitle')}
        </h2>
        <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>{t('appts.specialtiesNote')}</p>
      </div>

      <Dialog isOpen={bookDialog.isOpen} onClose={bookDialog.close} title={t('appts.book')} description={t('appts.bookDesc')}>
        <BookForm onBooked={refetch} onClose={bookDialog.close} />
      </Dialog>

      <Dialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        title={t('appts.cancelTitle')}
        {...(toCancel ? { description: t('appts.cancelConfirm', { doctor: toCancel.doctor_name }) } : {})}
      >
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="destructive" onClick={confirmCancel} isLoading={mutation.loading}>{t('appts.cancelAppt')}</Button>
          <Button type="button" variant="outline" onClick={confirmDialog.close}>{t('common.keep')}</Button>
        </div>
      </Dialog>
    </div>
  );
}
