/**
 * Tier 1 — the responder/contact view (SMS + in-app deep-link target).
 * RLS only lets an assigned recipient read the event. A contact can mark
 * "seen / responding / resolved" — and only an explicit "responding" makes the
 * requester's status truthfully say "X is responding". Real numbers are shown.
 */
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Siren, MapPin, Phone, Eye, HeartHandshake, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useRespondEvent } from './useEmergency';
import { acknowledgeEmergency, isTerminal } from './emergencyApi';
import './emergency.css';

export function EmergencyRespondPage() {
  const { t } = useTranslation('emergency');
  const { eventId } = useParams<{ eventId: string }>();
  const { event, acks, loading, error, refresh } = useRespondEvent(eventId);
  const [working, setWorking] = useState<string | null>(null);

  const act = async (action: 'seen' | 'responding' | 'resolved') => {
    if (!eventId) return;
    setWorking(action);
    const { ok, error: e } = await acknowledgeEmergency(eventId, action);
    setWorking(null);
    if (ok) {
      toast.success(
        action === 'responding' ? t('respond.thanksResponding')
          : action === 'resolved' ? t('respond.thanksResolved')
          : t('respond.thanksSeen'),
      );
      await refresh();
    } else {
      toast.error(e ?? t('beacon.errorTitle'));
    }
  };

  if (loading) {
    return <div className="em-respond"><p role="status" aria-live="polite" style={{ color: '#6b7280' }}>{t('respond.loading')}</p></div>;
  }
  if (error || !event) {
    return (
      <div className="em-respond">
        <div role="alert" style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '14px', padding: '1rem', color: '#991b1b' }}>
          {t('respond.notAuthorized')}
        </div>
      </div>
    );
  }

  const closed = isTerminal(event.status);
  const myActions = acks.map((a) => a.action);
  const lat = event.location_lat;
  const lng = event.location_lng;

  return (
    <div className="em-respond" style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
        <span style={{ width: 44, height: 44, borderRadius: '50%', background: '#b00020', color: 'white', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Siren className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#7f1020', margin: 0 }}>{t('respond.title')}</h1>
      </div>

      <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.55 }}>
        {event.resolved_by ? t('respond.introGeneric') : t('respond.introGeneric')}
      </p>

      {/* Location */}
      <div style={{ background: 'white', border: '1.5px solid #f3f4f6', borderRadius: '14px', padding: '1rem', margin: '0.85rem 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.85rem', color: '#374151' }}>
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('respond.location')}
        </div>
        {event.consented_location && lat != null && lng != null ? (
          <a href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noopener noreferrer"
             style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem', minHeight: '44px', padding: '0.4rem 0.9rem', borderRadius: '10px', background: '#0050b3', color: 'white', fontWeight: 700, textDecoration: 'none', fontSize: '0.85rem' }}>
            <MapPin className="h-4 w-4" aria-hidden="true" /> {t('respond.openMap')}
          </a>
        ) : (
          <p style={{ fontSize: '0.82rem', color: '#6b7280', margin: '0.4rem 0 0' }}>{t('respond.noLocation')}</p>
        )}
      </div>

      {/* Always show the real-services reminder */}
      <a href="tel:103" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: '52px', padding: '0.6rem 1rem', borderRadius: '12px', background: '#fff5f5', border: '2px solid #b00020', color: '#7f1020', fontWeight: 700, textDecoration: 'none', marginBottom: '0.85rem' }}>
        <Phone className="h-5 w-5 shrink-0" aria-hidden="true" /> {t('respond.callServices')}
      </a>

      {closed ? (
        <div role="status" style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '12px', padding: '0.85rem', color: '#065f46', fontWeight: 600 }}>
          {t('respond.alreadyClosed')}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Button variant="outline" onClick={() => void act('seen')} disabled={working !== null || myActions.includes('seen')}>
            {working === 'seen' ? <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            {t('respond.seen')}
          </Button>
          <Button onClick={() => void act('responding')} disabled={working !== null}>
            {working === 'responding' ? <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : <HeartHandshake className="h-4 w-4" aria-hidden="true" />}
            {t('respond.responding')}
          </Button>
          <Button variant="outline" onClick={() => void act('resolved')} disabled={working !== null}>
            {working === 'resolved' ? <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            {t('respond.resolved')}
          </Button>
        </div>
      )}
    </div>
  );
}
