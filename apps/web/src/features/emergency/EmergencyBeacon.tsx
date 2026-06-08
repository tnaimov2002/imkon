/**
 * Tier 1 — the alert beacon. Call-first is ALWAYS shown above it. Pressing it
 * sends a help request to the user's trusted contacts (never to emergency
 * services, and never claiming a dispatch). A confirmation gate prevents a stray
 * tap from firing. Honest under failure: on error it re-surfaces the real
 * numbers and never reports success.
 */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Siren, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { useReducedMotion } from '@/features/crisis/useReducedMotion';
import {
  submitEmergency,
  dispatchSms,
  getCurrentPosition,
  type EmergencyEventType,
  type Coords,
} from './emergencyApi';
import { EmergencyCallFirst } from './EmergencyCallFirst';

type BeaconStatus = { kind: 'idle' } | { kind: 'locating' } | { kind: 'sending' } | { kind: 'error' };

const TYPES: EmergencyEventType[] = ['medical', 'psychological', 'safety', 'other'];

interface Props {
  hasContacts: boolean;
  onSubmitted: (eventId: string) => void;
}

export function EmergencyBeacon({ hasContacts, onSubmitted }: Props) {
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  const reduced = useReducedMotion();

  const [type, setType] = useState<EmergencyEventType>('other');
  const [shareLocation, setShareLocation] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [status, setStatus] = useState<BeaconStatus>({ kind: 'idle' });

  const busy = status.kind === 'locating' || status.kind === 'sending';

  const openConfirm = useCallback(() => {
    if (!user?.id) {
      toast.error(t('beacon.notSignedIn'));
      return;
    }
    setConfirmOpen(true);
  }, [user?.id, t]);

  const run = useCallback(async () => {
    setConfirmOpen(false);
    let coords: Coords | null = null;
    if (shareLocation) {
      setStatus({ kind: 'locating' });
      coords = await getCurrentPosition();
    }
    setStatus({ kind: 'sending' });
    const toastId = toast.loading(t('beacon.sending'));
    try {
      const res = await submitEmergency({
        event_type: type,
        severity: 'high',
        consented_location: Boolean(coords),
        location_lat: coords?.lat ?? null,
        location_lng: coords?.lng ?? null,
      });
      // SMS is best-effort (honest-pending without provider config); the event +
      // in-app alerts are already persisted regardless.
      void dispatchSms(res.event_id);
      toast.success(t('status.requestLogged'), { id: toastId });
      setStatus({ kind: 'idle' });
      onSubmitted(res.event_id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'submit failed';
      toast.error(t('beacon.errorTitle'), { id: toastId, description: message });
      setStatus({ kind: 'error' });
    }
  }, [shareLocation, type, t, onSubmitted]);

  return (
    <div>
      <EmergencyCallFirst />

      <div className="em-card" style={{ background: 'white', border: '1.5px solid #f3f4f6', borderRadius: '16px', padding: '1.25rem' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--theme-text, #111827)', margin: 0 }}>
          {t('beacon.title')}
        </h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--theme-text-muted, #6b7280)', margin: '0.35rem 0 1rem', lineHeight: 1.5 }}>
          {t('beacon.idleHint')}
        </p>

        {/* Emergency type */}
        <fieldset style={{ border: 'none', padding: 0, margin: '0 0 0.85rem' }}>
          <legend style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem', padding: 0 }}>
            {t('beacon.typeLabel')}
          </legend>
          <div role="radiogroup" aria-label={t('beacon.typeLabel')} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {TYPES.map((ty) => {
              const selected = type === ty;
              return (
                <button
                  key={ty}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setType(ty)}
                  className="em-type-chip"
                  style={{
                    minHeight: '44px', padding: '0.4rem 0.9rem', borderRadius: '10px',
                    border: `1.5px solid ${selected ? '#b00020' : '#d1d5db'}`,
                    background: selected ? '#fff0f1' : 'white',
                    color: selected ? '#7f1020' : '#374151', fontWeight: selected ? 700 : 500, fontSize: '0.82rem',
                  }}
                >
                  {t(`beacon.types.${ty}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Location consent */}
        <div style={{ marginBottom: '0.5rem' }}>
          <label htmlFor="em-share-location" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
            <input id="em-share-location" type="checkbox" checked={shareLocation} onChange={(e) => setShareLocation(e.target.checked)} style={{ marginTop: '0.2rem', width: '20px', height: '20px' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>{t('beacon.locationConsent')}</span>
          </label>
          <p style={{ fontSize: '0.74rem', color: '#6b7280', margin: '0.15rem 0 0 1.7rem' }}>{t('beacon.locationNote')}</p>
        </div>

        {!hasContacts && (
          <p role="note" style={{ fontSize: '0.78rem', color: '#92400e', background: '#fef3c7', borderRadius: '10px', padding: '0.6rem 0.8rem', margin: '0.5rem 0' }}>
            {t('beacon.noContacts')}
          </p>
        )}

        <button
          type="button"
          onClick={openConfirm}
          disabled={busy}
          aria-label={t('beacon.button')}
          className="em-beacon-btn"
          style={{
            width: '100%', minHeight: '60px', marginTop: '0.5rem', borderRadius: '14px',
            background: '#b00020', color: 'white', fontWeight: 800, fontSize: '1.05rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
            border: 'none', cursor: busy ? 'wait' : 'pointer', opacity: busy ? 0.7 : 1,
          }}
        >
          {busy ? (
            <Loader2 className="h-6 w-6 motion-safe:animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Siren className={`h-6 w-6 ${!reduced ? 'motion-safe:animate-pulse' : ''}`} aria-hidden="true" />
          )}
          {t('beacon.button')}
        </button>

        <div role="status" aria-live="assertive" aria-atomic="true" style={{ marginTop: '0.6rem', textAlign: 'center' }}>
          {status.kind === 'locating' && <p style={{ fontSize: '0.82rem', color: '#374151' }}>{t('beacon.locating')}</p>}
          {status.kind === 'sending' && <p style={{ fontSize: '0.82rem', color: '#374151' }}>{t('beacon.sending')}</p>}
          {status.kind === 'error' && (
            <div role="alert" style={{ background: '#fee2e2', border: '2px solid #dc2626', borderRadius: '12px', padding: '0.85rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#991b1b', fontWeight: 700 }}>
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t('beacon.errorTitle')}</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#991b1b', margin: '0.3rem 0 0.6rem' }}>{t('beacon.errorBody')}</p>
              <Button variant="destructive" size="sm" onClick={openConfirm}>{t('beacon.retry')}</Button>
            </div>
          )}
        </div>
      </div>

      <Dialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('beacon.confirmTitle')}
        description={t('beacon.confirmBody')}
        size="md"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <Button variant="destructive" onClick={run} className="w-full">
            <Siren className="h-5 w-5" aria-hidden="true" />
            {t('beacon.confirmSend')}
          </Button>
          <Button variant="outline" onClick={() => setConfirmOpen(false)} className="w-full">
            {t('beacon.confirmCancel')}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
