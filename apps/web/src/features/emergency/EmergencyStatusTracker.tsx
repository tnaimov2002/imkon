/**
 * Tier 1 — live, TRUTHFUL status of an active help request. Every line reflects
 * real database state (delivery + acknowledgments). It never claims a response
 * that has not happened, and it always keeps "call 103 now" reachable.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Eye, HeartHandshake, ShieldCheck, Phone, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { cancelEmergency, type EmergencyEvent, type EmergencyNotification, type EmergencyAck } from './emergencyApi';
import { EmergencyCallFirst } from './EmergencyCallFirst';

interface Props {
  event: EmergencyEvent;
  notifications: EmergencyNotification[];
  acks: EmergencyAck[];
  shouldPromptCall103: boolean;
  onResolved: () => void;
}

export function EmergencyStatusTracker({ event, notifications, acks, shouldPromptCall103, onResolved }: Props) {
  const { t } = useTranslation('emergency');
  const [confirmSafe, setConfirmSafe] = useState(false);
  const [working, setWorking] = useState(false);

  const recipients = notifications.length;
  const smsPending = notifications.some((n) => n.channel === 'sms' && n.status === 'pending_config');
  const smsSent = notifications.filter((n) => n.channel === 'sms' && (n.status === 'sent' || n.status === 'delivered')).length;
  const responders = acks.filter((a) => a.action === 'responding');
  const seen = acks.filter((a) => a.action === 'seen');
  const resolvedAck = acks.find((a) => a.action === 'resolved');
  const isExpired = event.status === 'expired_unanswered';
  const isCancelled = event.status === 'cancelled';

  const markSafe = async () => {
    setConfirmSafe(false);
    setWorking(true);
    const { ok, error } = await cancelEmergency(event.id, 'self_safe');
    setWorking(false);
    if (ok) {
      toast.success(t('status.cancelled'));
      onResolved();
    } else {
      toast.error(error ?? t('beacon.errorTitle'));
    }
  };

  return (
    <div>
      {/* Call-first is ALWAYS available, even mid-request. */}
      <EmergencyCallFirst compact />

      <div className="em-card" style={{ background: 'white', border: '1.5px solid #f3f4f6', borderRadius: '16px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <CheckCircle2 className="h-5 w-5 text-green-700 shrink-0" aria-hidden="true" />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--theme-text, #111827)', margin: 0 }}>{t('status.heading')}</h2>
        </div>

        <div role="status" aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.85rem', color: '#065f46', fontWeight: 600, margin: 0 }}>{t('status.requestLogged')}</p>

          <p style={{ fontSize: '0.85rem', color: '#374151', margin: 0 }}>
            {recipients > 0 ? t('status.sentTo', { count: recipients }) : t('status.noRecipients')}
          </p>

          {smsPending && (
            <p role="note" style={{ fontSize: '0.78rem', color: '#92400e', background: '#fef3c7', borderRadius: '10px', padding: '0.55rem 0.75rem', margin: 0 }}>
              {t('status.smsPending')}
            </p>
          )}
          {smsSent > 0 && (
            <p style={{ fontSize: '0.8rem', color: '#065f46', margin: 0 }}>{t('status.smsSent', { count: smsSent })}</p>
          )}

          {/* Truthful acknowledgments */}
          {seen.map((a) => (
            <p key={a.id} style={{ fontSize: '0.85rem', color: '#374151', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Eye className="h-4 w-4 text-gray-500 shrink-0" aria-hidden="true" /> {t('status.seen', { name: a.responder_label ?? '—' })}
            </p>
          ))}
          {responders.map((a) => (
            <p key={a.id} style={{ fontSize: '0.9rem', color: '#047857', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('status.responding', { name: a.responder_label ?? '—' })}
            </p>
          ))}
          {resolvedAck && (
            <p style={{ fontSize: '0.9rem', color: '#047857', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('status.resolvedBy', { name: resolvedAck.responder_label ?? '—' })}
            </p>
          )}
        </div>

        {/* Honest escalation: keep pushing real help when no one has responded. */}
        {(shouldPromptCall103 || isExpired) && responders.length === 0 && !resolvedAck && (
          <div role="alert" style={{ marginTop: '0.85rem', background: '#fee2e2', border: '2px solid #dc2626', borderRadius: '12px', padding: '0.85rem' }}>
            <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#991b1b', margin: '0 0 0.5rem' }}>
              {isExpired ? t('status.expired') : t('status.noResponseYet')}
            </p>
            <a
              href="tel:103"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minHeight: '48px', padding: '0.5rem 1rem', borderRadius: '10px', background: '#b00020', color: 'white', fontWeight: 800, textDecoration: 'none' }}
            >
              <Phone className="h-5 w-5" aria-hidden="true" /> {t('status.callPrompt')}
            </a>
          </div>
        )}

        {!isCancelled && (
          <Button variant="outline" className="w-full" style={{ marginTop: '0.85rem' }} onClick={() => setConfirmSafe(true)} disabled={working}>
            {working ? <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> : null}
            {t('status.imSafe')}
          </Button>
        )}
      </div>

      <Dialog isOpen={confirmSafe} onClose={() => setConfirmSafe(false)} title={t('status.imSafe')} description={t('status.imSafeConfirm')} size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <Button onClick={markSafe} className="w-full">{t('status.imSafeConfirmYes')}</Button>
          <Button variant="outline" onClick={() => setConfirmSafe(false)} className="w-full">{t('beacon.confirmCancel')}</Button>
        </div>
      </Dialog>
    </div>
  );
}
