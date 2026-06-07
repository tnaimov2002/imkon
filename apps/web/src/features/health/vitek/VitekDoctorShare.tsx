import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Copy, Check, Mail, Clock, Link2, Trash2, AlertTriangle } from 'lucide-react';
import {
  createShareLink, getShareLinks, revokeShareLink,
  type ShareLink,
} from '../healthApi';

interface VitekDoctorShareProps {
  analysisId: string;
  userId: string;
  onBack: () => void;
}

const EXPIRY_OPTIONS = [
  { days: 7, key: 'expiry_7' },
  { days: 14, key: 'expiry_14' },
  { days: 30, key: 'expiry_30' },
] as const;

/**
 * Doctor Share — generate, list, and revoke time-limited secure links.
 * Persists via the hlth_vitek_share_links bridge view. All async feedback is
 * announced via aria-live regions. Fully localized.
 */
export function VitekDoctorShare({ analysisId, userId, onBack }: VitekDoctorShareProps) {
  const { t } = useTranslation('health');
  const [expiryDays, setExpiryDays] = useState(14);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [links, setLinks] = useState<ShareLink[]>([]);
  const [liveMessage, setLiveMessage] = useState('');

  // Load existing share links for this analysis.
  useEffect(() => {
    if (!analysisId) return;
    let cancelled = false;
    getShareLinks(analysisId).then((data) => { if (!cancelled) setLinks(data); });
    return () => { cancelled = true; };
  }, [analysisId]);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError('');

    const result = await createShareLink(
      userId,
      analysisId,
      expiryDays,
      email || undefined,
      name || undefined,
    );

    setLoading(false);

    if (!result.link) {
      setError(result.backendMissing ? t('vitek.share.error_unavailable') : t('vitek.share.error_failed'));
      return;
    }

    const url = `${window.location.origin}/share/vitek/${result.link.share_token}`;
    setShareUrl(url);
    setLinks((prev) => [result.link as ShareLink, ...prev]);
    setLiveMessage(t('vitek.share.live_generated'));
    toast.success(t('vitek.share.ready'));
  }, [userId, analysisId, expiryDays, email, name, t]);

  const handleCopy = useCallback(async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setLiveMessage(t('vitek.share.live_copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t('vitek.share.copy_failed'));
    }
  }, [t]);

  const handleRevoke = useCallback(async (linkId: string) => {
    const result = await revokeShareLink(linkId);
    if (result.ok) {
      setLinks((prev) => prev.map((l) => l.id === linkId ? { ...l, revoked: true } : l));
      toast.success(t('vitek.share.revoked'));
    } else {
      toast.error(t('vitek.share.error_failed'));
    }
  }, [t]);

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="hlth-share">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('vitek.share.back_to_results')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 className="hlth-share__title" style={{ margin: 0 }}>{t('vitek.share.title')}</h1>
      </div>

      <p className="hlth-share__desc">{t('vitek.share.desc')}</p>

      {/* Live region for async share/copy feedback */}
      <p className="hlth-sr-only" role="status" aria-live="polite">{liveMessage}</p>

      {!shareUrl ? (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="vitek-doctor-name" style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>
              {t('vitek.share.doctor_name')}
            </label>
            <input
              id="vitek-doctor-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('vitek.share.doctor_name_placeholder')}
              style={{
                width: '100%', padding: '0.75rem 1rem', border: '1px solid #e5e7eb',
                borderRadius: 12, fontSize: '0.9375rem', boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="vitek-doctor-email" style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>
              {t('vitek.share.email')}
            </label>
            <input
              id="vitek-doctor-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('vitek.share.email_placeholder')}
              style={{
                width: '100%', padding: '0.75rem 1rem', border: '1px solid #e5e7eb',
                borderRadius: 12, fontSize: '0.9375rem', boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>
              <Clock style={{ display: 'inline', width: 14, height: 14, verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
              {t('vitek.share.expiry_label')}
            </span>
            <div className="hlth-share__expiry-options" role="group" aria-label={t('vitek.share.expiry_label')}>
              {EXPIRY_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  className={`hlth-share__expiry-btn ${expiryDays === opt.days ? 'hlth-share__expiry-btn--active' : ''}`}
                  onClick={() => setExpiryDays(opt.days)}
                  aria-pressed={expiryDays === opt.days}
                >
                  {t(`vitek.share.${opt.key}`)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="hlth-inline-error" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertTriangle aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            className="hlth-btn hlth-btn--primary hlth-btn--lg"
            onClick={handleGenerate}
            disabled={loading}
          >
            <Link2 aria-hidden="true" />
            {loading ? t('vitek.share.generating') : t('vitek.share.generate')}
          </button>
        </>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#ecfdf5',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '0.75rem',
            }} aria-hidden="true">
              <Check style={{ color: '#059669', width: 28, height: 28 }} />
            </div>
            <p style={{ fontSize: '1rem', fontWeight: 600, color: '#059669' }}>{t('vitek.share.ready')}</p>
          </div>

          <div className="hlth-share__link-box">
            <span className="hlth-share__link-text">{shareUrl}</span>
            <button className="hlth-btn hlth-btn--sm hlth-btn--primary" onClick={() => handleCopy(shareUrl)}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? t('vitek.share.copied') : t('vitek.share.copy')}
            </button>
          </div>

          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>
            {t('vitek.share.expiry_note', { days: expiryDays })}
          </p>

          <p style={{ fontSize: '0.75rem', color: '#92400e', marginBottom: '1rem' }} role="note">
            {t('vitek.share.viewer_pending')}
          </p>

          {error && (
            <div className="hlth-inline-error" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertTriangle aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {email && (
            <button
              className="hlth-btn hlth-btn--secondary hlth-btn--lg"
              onClick={() => {
                const mailLink = `mailto:${email}?subject=IMKON VITEK&body=${encodeURIComponent(`${name || ''}\n${shareUrl}`)}`;
                window.open(mailLink);
              }}
            >
              <Mail aria-hidden="true" /> {t('vitek.share.send_email')}
            </button>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
              <ArrowLeft aria-hidden="true" /> {t('vitek.share.back_to_results')}
            </button>
          </div>
        </>
      )}

      {/* Existing links list */}
      {links.length > 0 && (
        <div className="hlth-share__links">
          <h2 className="hlth-share__links-heading">{t('vitek.share.active_links')}</h2>
          <div className="hlth-share__links-list">
            {links.map((link) => {
              const expired = isExpired(link.expires_at);
              const url = `${window.location.origin}/share/vitek/${link.share_token}`;
              return (
                <div key={link.id} className={`hlth-share__link-item ${link.revoked ? 'hlth-share__link-item--revoked' : ''}`}>
                  <div className="hlth-share__link-info">
                    <span className="hlth-share__link-doctor">{link.recipient_name || link.recipient_email || '—'}</span>
                    <span className="hlth-share__link-expires">
                      <Clock size={10} aria-hidden="true" />
                      {link.revoked ? t('vitek.share.revoked')
                        : expired ? t('vitek.share.expired')
                        : new Date(link.expires_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="hlth-share__link-actions">
                    {!link.revoked && !expired && (
                      <>
                        <button
                          className="hlth-share__action-btn"
                          onClick={() => handleCopy(url)}
                          aria-label={t('vitek.share.copy')}
                          title={t('vitek.share.copy')}
                        >
                          <Copy size={14} aria-hidden="true" />
                        </button>
                        <button
                          className="hlth-share__action-btn hlth-share__action-btn--revoke"
                          onClick={() => handleRevoke(link.id)}
                          aria-label={t('vitek.share.revoke')}
                          title={t('vitek.share.revoke')}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
