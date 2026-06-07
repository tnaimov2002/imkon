import { useState, useCallback } from 'react';
import { ArrowLeft, Copy, Check, Mail, Clock, Link2 } from 'lucide-react';
import { createShareLink } from '../healthApi';

interface VitekDoctorShareProps {
  analysisId: string;
  userId: string;
  onBack: () => void;
}

const EXPIRY_OPTIONS = [
  { days: 7, label: '7 kun' },
  { days: 14, label: '14 kun' },
  { days: 30, label: '30 kun' },
];

/**
 * Doctor Share — generate time-limited secure link to share analysis.
 */
export function VitekDoctorShare({ analysisId, userId, onBack }: VitekDoctorShareProps) {
  const [expiryDays, setExpiryDays] = useState(14);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError('');

    const link = await createShareLink(
      userId,
      analysisId,
      expiryDays,
      email || undefined,
      name || undefined,
    );

    if (link) {
      const url = `${window.location.origin}/share/vitek/${link.share_token}`;
      setShareUrl(url);
    } else {
      setError("Havola yaratishda xatolik yuz berdi. Qayta urinib ko'ring.");
    }
    setLoading(false);
  }, [userId, analysisId, expiryDays, email, name]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [shareUrl]);

  return (
    <div className="hlth-share">
      {/* Back */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="hlth-upload__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} />
        </button>
        <h1 className="hlth-share__title" style={{ margin: 0 }}>Shifokor bilan baham ko'rish</h1>
      </div>

      <p className="hlth-share__desc">
        Xavfsiz havola yarating va shifokoringizga yuboring.
        Shifokor IMKON akkauntisiz natijalarni ko'ra oladi.
      </p>

      {!shareUrl ? (
        <>
          {/* Recipient info (optional) */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>
              Shifokor ismi (ixtiyoriy)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masalan: Dr. Karimov"
              style={{
                width: '100%', padding: '0.75rem 1rem', border: '1px solid #e5e7eb',
                borderRadius: 12, fontSize: '0.9375rem', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>
              Email (ixtiyoriy)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shifokor@example.com"
              style={{
                width: '100%', padding: '0.75rem 1rem', border: '1px solid #e5e7eb',
                borderRadius: 12, fontSize: '0.9375rem', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Expiry selection */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>
              <Clock style={{ display: 'inline', width: 14, height: 14, verticalAlign: 'middle', marginRight: 4 }} />
              Havola muddati
            </label>
            <div className="hlth-share__expiry-options">
              {EXPIRY_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  className={`hlth-share__expiry-btn ${expiryDays === opt.days ? 'hlth-share__expiry-btn--active' : ''}`}
                  onClick={() => setExpiryDays(opt.days)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p style={{ color: '#dc2626', fontSize: '0.8125rem', marginBottom: '1rem' }}>{error}</p>
          )}

          <button
            className="hlth-btn hlth-btn--primary hlth-btn--lg"
            onClick={handleGenerate}
            disabled={loading}
          >
            <Link2 />
            {loading ? 'Yaratilmoqda...' : 'Xavfsiz havola yaratish'}
          </button>
        </>
      ) : (
        <>
          {/* Share link generated */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#ecfdf5',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '0.75rem',
            }}>
              <Check style={{ color: '#059669', width: 28, height: 28 }} />
            </div>
            <p style={{ fontSize: '1rem', fontWeight: 600, color: '#059669' }}>Havola tayyor!</p>
          </div>

          <div className="hlth-share__link-box">
            <span className="hlth-share__link-text">{shareUrl}</span>
            <button className="hlth-btn hlth-btn--sm hlth-btn--primary" onClick={handleCopy}>
              {copied ? <Check /> : <Copy />}
              {copied ? 'Nusxalandi!' : 'Nusxalash'}
            </button>
          </div>

          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '1rem' }}>
            Bu havola {expiryDays} kun amal qiladi. Shifokor IMKON akkauntisiz natijalarni ko'ra oladi.
          </p>

          {email && (
            <button
              className="hlth-btn hlth-btn--secondary hlth-btn--lg"
              onClick={() => {
                const mailLink = `mailto:${email}?subject=IMKON VITEK tahlil natijalari&body=Hurmatli ${name || 'shifokor'},\n\nIMKON platformasidagi VITEK tahlil natijalarim:\n${shareUrl}\n\nHurmat bilan`;
                window.open(mailLink);
              }}
            >
              <Mail /> Email orqali yuborish
            </button>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
              <ArrowLeft /> Natijalarga qaytish
            </button>
          </div>
        </>
      )}
    </div>
  );
}
