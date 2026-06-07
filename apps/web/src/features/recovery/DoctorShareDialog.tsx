/**
 * DoctorShareDialog — Generate and manage doctor share links
 *
 * Connected to Supabase RPCs: create_doctor_share_link, get_share_links, revoke_share_link
 */
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Link2, Copy, Check, X, Clock,
  Trash2,
} from 'lucide-react';
import * as api from './recoveryApi';
import type { ShareLink } from './recoveryApi';

interface DoctorShareDialogProps {
  analysisId: string;
  onClose: () => void;
}

export function DoctorShareDialog({ analysisId, onClose }: DoctorShareDialogProps) {
  const { t } = useTranslation('recovery');
  const [doctorName, setDoctorName] = useState('');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [expiresIn, setExpiresIn] = useState<'24h' | '72h' | '7d'>('72h');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [links, setLinks] = useState<ShareLink[]>([]);

  // Load existing share links on mount
  useEffect(() => {
    api.getShareLinks(analysisId)
      .then(data => setLinks(data))
      .catch(err => console.error('Failed to load share links:', err));
  }, [analysisId]);

  const generateLink = useCallback(async () => {
    if (!doctorName.trim()) return;
    setIsGenerating(true);

    try {
      const expiresMap = { '24h': 24, '72h': 72, '7d': 168 };
      const emailVal = doctorEmail.trim() || undefined;
      const result = await api.createShareLink(
        analysisId,
        doctorName.trim(),
        emailVal,
        expiresMap[expiresIn]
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

      setLinks(prev => [newLink, ...prev]);
      setDoctorName('');
      setDoctorEmail('');
    } catch (err) {
      console.error('Failed to create share link:', err);
    } finally {
      setIsGenerating(false);
    }
  }, [analysisId, doctorName, doctorEmail, expiresIn]);

  const copyLink = useCallback((token: string) => {
    const url = `${window.location.origin}/recovery/shared/${token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  const handleRevoke = useCallback(async (linkId: string) => {
    try {
      await api.revokeShareLink(linkId);
      setLinks(prev => prev.map(l => l.id === linkId ? { ...l, revoked: true } : l));
    } catch (err) {
      console.error('Failed to revoke link:', err);
    }
  }, []);

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="recovery-share-overlay" onClick={(e) => {
      if ((e.target as HTMLElement).classList.contains('recovery-share-overlay')) onClose();
    }}>
      <div className="recovery-share-dialog" role="dialog" aria-modal="true" aria-label={t('share.heading')}>
        <div className="recovery-share-dialog__header">
          <h2 className="recovery-share-dialog__title">{t('share.heading')}</h2>
          <button className="recovery-share-dialog__close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p className="recovery-share-dialog__desc">{t('share.sub')}</p>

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
              placeholder="Dr. Abdullayev"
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
              placeholder="doctor@example.com"
            />
          </div>
          <div className="recovery-share__field">
            <label className="recovery-share__label">{t('share.expires_in')}</label>
            <div className="recovery-share__expires-btns">
              {(['24h', '72h', '7d'] as const).map((val) => (
                <button
                  key={val}
                  className={`recovery-share__expire-btn ${expiresIn === val ? 'recovery-share__expire-btn--active' : ''}`}
                  onClick={() => setExpiresIn(val)}
                >
                  {t(`share.expires_${val}`)}
                </button>
              ))}
            </div>
          </div>
          <button
            className="recovery-btn recovery-btn--primary"
            onClick={generateLink}
            disabled={!doctorName.trim() || isGenerating}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isGenerating ? '...' : (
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
          {links.length === 0 ? (
            <p className="recovery-share__no-links">{t('share.no_links')}</p>
          ) : (
            <div className="recovery-share__links-list">
              {links.map(link => (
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
                          className="recovery-share__action-btn"
                          onClick={() => copyLink(link.token)}
                          title={t('share.copy_link')}
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <button
                          className="recovery-share__action-btn recovery-share__action-btn--revoke"
                          onClick={() => handleRevoke(link.id)}
                          title={t('share.revoke')}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
