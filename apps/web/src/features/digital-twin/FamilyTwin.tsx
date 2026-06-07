import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { TwinNotice } from './TwinStates';
import {
  fetchFamilyGrants,
  createFamilyGrant,
  revokeFamilyGrant,
  type FamilyGrantRow,
  type TwinGrantScope,
} from './twinApi';

interface Props {
  onBack: () => void;
}

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pending: { bg: '#fef3c7', color: '#92400e' },
  accepted: { bg: '#d1fae5', color: '#065f46' },
  declined: { bg: '#fee2e2', color: '#991b1b' },
  revoked: { bg: '#f3f4f6', color: '#4b5563' },
  expired: { bg: '#f3f4f6', color: '#4b5563' },
};

export function FamilyTwin({ onBack }: Props) {
  const { t } = useTranslation('digital-twin');
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [grants, setGrants] = useState<FamilyGrantRow[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState<TwinGrantScope>('documents');
  const [sending, setSending] = useState(false);

  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await fetchFamilyGrants(user.id);
    if (res.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (res.error) toast.error(t('familyScreen.loadError'));
    setGrants(res.data);
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSend = useCallback(async () => {
    if (!user || sending) return;
    setSending(true);
    const res = await createFamilyGrant(user.id, { granteeEmail: email, scope });
    setSending(false);
    if (res.backendMissing) {
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error || !res.data) {
      toast.error(t('familyScreen.sendError'));
      return;
    }
    toast.success(t('familyScreen.sent'));
    setGrants((prev) => [res.data as FamilyGrantRow, ...prev]);
    setEmail('');
    setScope('documents');
    setFormOpen(false);
  }, [user, sending, email, scope, t]);

  const handleRevoke = useCallback(async () => {
    if (!revokeId || revoking) return;
    setRevoking(true);
    const res = await revokeFamilyGrant(revokeId);
    setRevoking(false);
    if (res.error) {
      toast.error(t('familyScreen.revokeError'));
      return;
    }
    toast.success(t('familyScreen.revoked'));
    setGrants((prev) => prev.map((g) => (g.id === revokeId ? { ...g, status: 'revoked' } : g)));
    setRevokeId(null);
  }, [revokeId, revoking, t]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div>
      <button className="twin-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('familyScreen.title')}</h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1rem' }}>{t('familyScreen.subtitle')}</p>

      {/* Honest explanation of what this does (replaces fabricated sample chat) */}
      <div style={{ background: '#f0fdfa', borderRadius: 12, padding: '0.85rem 1rem', border: '1.5px solid #99f6e4', marginBottom: '1.5rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        <Lock size={18} color="#115e59" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <p style={{ fontSize: '0.78rem', color: '#115e59', lineHeight: 1.5, margin: 0 }}>{t('familyScreen.honestNote')}</p>
      </div>

      {!loading && !backendMissing && (
        <button className="twin-btn twin-btn-primary" onClick={() => setFormOpen(true)} style={{ marginBottom: '1rem' }}>
          <Plus size={16} aria-hidden="true" /> {t('familyScreen.addGrant')}
        </button>
      )}

      <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>{t('familyScreen.grantsTitle')}</h2>

      {loading ? (
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : backendMissing ? (
        <TwinNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
      ) : grants.length === 0 ? (
        <TwinNotice icon="👨‍👩‍👧" tone="neutral" title={t('familyScreen.grantsTitle')} body={t('familyScreen.empty')} />
      ) : (
        grants.map((g) => {
          const status = g.status ?? 'pending';
          const sc = STATUS_COLORS[status] ?? STATUS_COLORS.pending;
          const canRevoke = status === 'pending' || status === 'accepted';
          return (
            <div key={g.id} style={{ background: 'white', borderRadius: 14, padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{g.grantee_email ?? g.grantee_id ?? '—'}</div>
                <div style={{ fontSize: '0.74rem', color: '#4b5563' }}>
                  {g.scope === 'full' ? t('familyScreen.scope.full') : t('familyScreen.scope.documents')}
                </div>
              </div>
              <span className="twin-badge" style={{ background: sc!.bg, color: sc!.color }}>
                {t(`familyScreen.status.${status}`)}
              </span>
              {canRevoke && (
                <button className="twin-btn twin-btn-outline" onClick={() => setRevokeId(g.id)} style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>
                  {t('familyScreen.revoke')}
                </button>
              )}
            </div>
          );
        })
      )}

      {/* Invite dialog */}
      <Dialog isOpen={formOpen} onClose={() => setFormOpen(false)} title={t('familyScreen.addGrant')} size="md">
        <label htmlFor="twin-grant-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#111827', marginBottom: '0.3rem' }}>
          {t('familyScreen.emailLabel')}
        </label>
        <input
          id="twin-grant-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('familyScreen.emailPlaceholder')}
          autoComplete="off"
          style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: 10, border: '1.5px solid #d1d5db', fontSize: '0.9rem', marginBottom: '1rem', minHeight: 44 }}
        />

        <fieldset style={{ border: 'none', padding: 0, margin: '0 0 1rem' }}>
          <legend style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827', marginBottom: '0.4rem' }}>{t('familyScreen.scopeLabel')}</legend>
          {(['documents', 'full'] as TwinGrantScope[]).map((s) => (
            <label key={s} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.4rem 0', fontSize: '0.82rem', color: '#374151', cursor: 'pointer' }}>
              <input type="radio" name="twin-scope" value={s} checked={scope === s} onChange={() => setScope(s)} style={{ width: 18, height: 18 }} />
              {t(`familyScreen.scope.${s}`)}
            </label>
          ))}
        </fieldset>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="twin-btn twin-btn-outline" onClick={() => setFormOpen(false)} style={{ flex: 1 }}>{t('familyScreen.cancel')}</button>
          <button className="twin-btn twin-btn-primary" onClick={handleSend} disabled={sending || !emailValid} style={{ flex: 1, opacity: emailValid ? 1 : 0.5 }}>
            {sending ? t('familyScreen.sending') : t('familyScreen.send')}
          </button>
        </div>
      </Dialog>

      {/* Revoke confirmation dialog */}
      <Dialog isOpen={revokeId !== null} onClose={() => setRevokeId(null)} title={t('familyScreen.revokeTitle')} description={t('familyScreen.revokeDesc')} size="sm">
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="twin-btn twin-btn-outline" onClick={() => setRevokeId(null)} style={{ flex: 1 }}>{t('familyScreen.cancel')}</button>
          <button className="twin-btn" onClick={handleRevoke} disabled={revoking} style={{ background: '#dc2626', color: 'white', flex: 1 }}>
            {t('familyScreen.revokeConfirm')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
