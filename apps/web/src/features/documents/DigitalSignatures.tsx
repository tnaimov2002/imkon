import { useEffect, useState } from 'react';
import { ArrowLeft, Shield, PenTool, RefreshCw, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchSignedForms,
  fetchTemplates,
  localize,
  type DocUserForm,
  type DocTemplate,
} from './documentsApi';

interface Props { onBack: () => void; }

export function DigitalSignatures({ onBack }: Props) {
  const { t, i18n } = useTranslation('documents');
  const lang = i18n.language;
  const { user } = useAuth();
  const [signed, setSigned] = useState<DocUserForm[]>([]);
  const [templates, setTemplates] = useState<Record<string, DocTemplate>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const [signedRes, tplRes] = await Promise.all([fetchSignedForms(user.id), fetchTemplates()]);
    if (signedRes.error) {
      setError(signedRes.error);
      setSigned([]);
    } else {
      setSigned(signedRes.data ?? []);
    }
    const tplMap: Record<string, DocTemplate> = {};
    for (const tpl of tplRes.data ?? []) tplMap[tpl.id] = tpl;
    setTemplates(tplMap);
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  function formName(f: DocUserForm): string {
    const tpl = f.template_id ? templates[f.template_id] : undefined;
    return tpl ? localize(tpl.name, lang, tpl.slug) : t('myForms.untitled');
  }

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>✍️ {t('signatures.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{t('signatures.subtitle')}</p>

      {/* Real signing happens in the dedicated E-imzo module — link there honestly */}
      <Link to="/dashboard/e-imzo" className="doc-card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', textDecoration: 'none', marginBottom: '1.5rem' }}>
        <span style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }} aria-hidden="true">🔐</span>
        <span style={{ flex: 1 }}>
          <span style={{ display: 'block', fontWeight: 700, fontSize: '0.92rem', color: '#111827' }}>{t('signatures.eimzoTitle')}</span>
          <span style={{ display: 'block', fontSize: '0.76rem', color: '#6b7280' }}>{t('signatures.eimzoDesc')}</span>
        </span>
        <ArrowRight size={18} aria-hidden="true" style={{ color: 'var(--doc-600)' }} />
      </Link>

      <div className="doc-section">
        <h2 className="doc-section-title" style={{ fontSize: '0.95rem' }}>📜 {t('signatures.historyTitle')}</h2>
        {!user?.id ? (
          <div className="doc-state"><div className="doc-state-icon" aria-hidden="true">🔒</div><div className="doc-state-title">{t('common.signInRequired')}</div></div>
        ) : (
          <div aria-live="polite">
            {loading ? (
              <div>{[0, 1].map((n) => <div key={n} className="doc-skel" style={{ height: 52, marginBottom: '0.4rem' }} aria-hidden="true" />)}</div>
            ) : error ? (
              <div className="doc-state doc-state-error" role="alert">
                <div className="doc-state-icon" aria-hidden="true">⚠️</div>
                <div className="doc-state-title">{t('common.errorTitle')}</div>
                <button className="doc-btn doc-btn-primary" style={{ marginTop: '0.5rem' }} onClick={() => void load()}><RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}</button>
              </div>
            ) : signed.length === 0 ? (
              <div className="doc-state">
                <div className="doc-state-icon" aria-hidden="true">📝</div>
                <div className="doc-state-title">{t('signatures.emptyTitle')}</div>
                <p style={{ fontSize: '0.8rem' }}>{t('signatures.emptyBody')}</p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {signed.map((f) => (
                  <li key={f.id} style={{ background: '#f8fafc', borderRadius: '10px', padding: '0.6rem 0.85rem', marginBottom: '0.3rem', display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.82rem' }}>
                    <PenTool size={14} aria-hidden="true" style={{ color: '#4338ca', flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600 }}>{formName(f)}</span>
                      <span style={{ color: '#9ca3af', marginLeft: '0.3rem' }}>· {(f.submitted_at ?? f.created_at)?.slice(0, 10)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Honest security note — no unverifiable "blockchain" claim */}
      <div style={{ background: '#eef2ff', borderRadius: '14px', padding: '1rem', marginTop: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <Shield size={18} aria-hidden="true" style={{ color: '#4338ca', flexShrink: 0, marginTop: '0.1rem' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#312e81' }}>{t('signatures.securityTitle')}</div>
            <div style={{ fontSize: '0.75rem', color: '#4338ca' }}>{t('signatures.securityBody')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
