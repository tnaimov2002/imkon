/**
 * DoctorShareDialog — Generate and manage doctor share links
 *
 * Connected to Supabase RPCs: create_doctor_share_link, get_share_links, revoke_share_link.
 * Built on the shared accessible Dialog (focus trap, Escape to close, focus
 * restore). All create/copy/revoke outcomes are surfaced via toasts; revoking
 * an active link requires explicit confirmation.
 */
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Link2, Copy, Check, Clock, Trash2, Loader2, AlertTriangle,
} from 'lucide-react';
import { Dialog } from '@/components/ui';
import * as api from './recoveryApi';
import type { ShareLink } from './recoveryApi';

interface DoctorShareDialogProps {
  analysisId: string;
  onClose: () => void;
}

const EXPIRES_MAP = { '24h': 24, '72h': 72, '7d': 168 } as const;
type ExpiresOption = keyof typeof EXPIRES_MAP;

export function DoctorShareDialog({ analysisId, onClose }: DoctorShareDialogProps) {
  const { t } = useTranslation('recovery');
  const [doctorName, setDoctorName] = useState('');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [expiresIn, setExpiresIn] = useState<ExpiresOption>('72h');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [links, setLinks] = useState<ShareLink[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadingLinks(true);
    api.getShareLinks(analysisId)
      .then((data) => { if (!cancelled) setLinks(data); })
      .catch(() => { if (!cancelled) toast.error(t('share.load_error')); })
      .finally(() => { if (!cancelled) setLoadingLinks(false); });
    return () => { cancelled = true; };
  }, [analysisId, t]);

  const generateLink = useCallback(async () => {
    if (!doctorName.trim()) {
      toast.error(t('share.name_required'));
      return;
    }
    setIsGenerating(true);
    try {
      const emailVal = doctorEmail.trim() || undefined;
      const result = await api.createShareLink(
        analysisId,
        doctorName.trim(),
        emailVal,
        EXPIRES_MAP[expiresIn],
      );

      const newLink: ShareLink = {
        id: result.id,
        token: result.token,
        doctor_name: doctorName.trim(),
        ...(emailVal ? { doctor_email: emailVal } : {}),
        expires_at: result.expires_at,
        revoked: false,
        created_at: new Date().toISOString(),
      };

      setLinks((prev) => [newLink, ...prev]);
      setDoctorName('');
      setDoctorEmail('');
      toast.success(t('share.link_created'));
    } catch {
      toast.error(t('share.create_error'));
    } finally {
      setIsGenerating(false);
    }
  }, [analysisId, doctorName, doctorEmail, expiresIn, t]);

  const copyLink = useCallback(
    async (token: string) => {
      const url = `${window.location.origin}/recovery/shared/${token}`;
      try {
        await navigator.clipboard.writeText(url);
        setCopiedToken(token);
        toast.success(t('share.copied'));
        setTimeout(() => setCopiedToken((cur) => (cur === token ? null : cur)), 2000);
      } catch {
        toast.error(t('share.copy_error'));
      }
    },
    [t],
  );

  const confirmRevoke = useCallback(async () => {
    if (!pendingRevokeId) return;
    setRevoking(true);
    try {
      await api.revokeShareLink(pendingRevokeId);
      setLinks((prev) => prev.map((l) => (l.id === pendingRevokeId ? { ...l, revoked: true } : l)));
      toast.success(t('share.revoked_toast'));
      setPendingRevokeId(null);
    } catch {
      toast.error(t('share.revoke_error'));
    } finally {
      setRevoking(false);
    }
  }, [pendingRevokeId, t]);

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <>
      <Dialog isOpen onClose={onClose} title={t('share.heading')} description={t('share.sub')} size="md">
        {/* New link form */}
        <div className="recovery-share__form">
          <div className="recovery-share__field">
            <label htmlFor="doctor-name" className="recovery-share__label">{t('share.doctor_name')}</label>
            <input
              id="doctor-name"
              type="text"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="recovery-share__input"
              placeholder={t('share.doctor_name_placeholder')}
            />
          </div>
          <div className="recovery-share__field">
            <label htmlFor="doctor-email" className="recovery-share__label">{t('share.doctor_email')}</label>
            <input
              id="doctor-email"
              type="email"
              value={doctorEmail}
              onChange={(e) => setDoctorEmail(e.target.value)}
              className="recovery-share__input"
              placeholder={t('share.doctor_email_placeholder')}
            />
          </div>
          <div className="recovery-share__field">
            <span className="recovery-share__label" id="expires-label">{t('share.expires_in')}</span>
            <div className="recovery-share__expires-btns" role="group" aria-labelledby="expires-label">
              {(['24h', '72h', '7d'] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`recovery-share__expire-btn ${expiresIn === val ? 'recovery-share__expire-btn--active' : ''}`}
                  onClick={() => setExpiresIn(val)}
                  aria-pressed={expiresIn === val}
                >
                  {t(`share.expires_${val}`)}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="recovery-btn recovery-btn--primary"
            onClick={generateLink}
            disabled={!doctorName.trim() || isGenerating}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isGenerating ? (
              <>
                <span className="sr-only" role="status">{t('loading')}</span>
                <Loader2 size={16} className="recovery-processing__spin" aria-hidden="true" />
              </>
            ) : (
              <>
                <Link2 size={16} aria-hidden="true" />
                {t('share.generate_link')}
              </>
            )}
          </button>
        </div>

        {/* Active links */}
        <div className="recovery-share__links">
          <h3 className="recovery-share__links-heading">{t('share.active_links')}</h3>
          {loadingLinks ? (
            <p className="recovery-share__no-links" role="status">{t('loading')}</p>
          ) : links.length === 0 ? (
            <p className="recovery-share__no-links">{t('share.no_links')}</p>
          ) : (
            <div className="recovery-share__links-list">
              {links.map((link) => (
                <div key={link.id} className={`recovery-share__link-item ${link.revoked ? 'recovery-share__link-item--revoked' : ''}`}>
                  <div className="recovery-share__link-info">
                    <span className="recovery-share__link-doctor">{link.doctor_name}</span>
                    {link.doctor_email && (
                      <span className="recovery-share__link-email">{link.doctor_email}</span>
                    )}
                    <span className="recovery-share__link-expires">
                      <Clock size={10} aria-hidden="true" />
                      {link.revoked ? t('share.link_revoked') :
                        isExpired(link.expires_at) ? t('share.link_expired') :
                        new Date(link.expires_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="recovery-share__link-actions">
                    {!link.revoked && !isExpired(link.expires_at) && (
                      <>
                        <button
                          type="button"
                          className="recovery-share__action-btn"
                          onClick={() => copyLink(link.token)}
                          aria-label={t('share.copy_link')}
                          title={t('share.copy_link')}
                        >
                          {copiedToken === link.token ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          className="recovery-share__action-btn recovery-share__action-btn--revoke"
                          onClick={() => setPendingRevokeId(link.id)}
                          aria-label={t('share.revoke')}
                          title={t('share.revoke')}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Dialog>

      {/* Revoke confirmation */}
      {pendingRevokeId && (
        <Dialog
          isOpen
          onClose={() => (revoking ? undefined : setPendingRevokeId(null))}
          title={t('share.revoke_confirm_title')}
          description={t('share.revoke_confirm_desc')}
          size="sm"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
            <AlertTriangle size={20} style={{ color: '#dc2626', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p style={{ fontSize: '0.875rem', color: 'var(--recovery-fg-muted)', margin: 0, lineHeight: 1.5 }}>
              {t('share.revoke_confirm_body')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="recovery-btn recovery-btn--secondary"
              onClick={() => setPendingRevokeId(null)}
              disabled={revoking}
            >
              {t('share.revoke_cancel')}
            </button>
            <button
              type="button"
              className="recovery-btn recovery-btn--danger"
              onClick={confirmRevoke}
              disabled={revoking}
            >
              {revoking ? (
                <>
                  <span className="sr-only" role="status">{t('loading')}</span>
                  <Loader2 size={16} className="recovery-processing__spin" aria-hidden="true" />
                </>
              ) : (
                t('share.revoke')
              )}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
