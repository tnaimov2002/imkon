import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchUserForms,
  fetchTemplates,
  localize,
  type DocUserForm,
  type DocTemplate,
  type FormStatus,
} from './documentsApi';

interface Props { onBack: () => void; }

const STATUS_STYLE: Record<FormStatus, { color: string; bg: string }> = {
  draft: { color: '#6b7280', bg: '#f3f4f6' },
  submitted: { color: '#0ea5e9', bg: '#dbeafe' },
  in_review: { color: '#7c3aed', bg: '#ede9fe' },
  approved: { color: '#059669', bg: '#d1fae5' },
  rejected: { color: '#dc2626', bg: '#fee2e2' },
  needs_revision: { color: '#f59e0b', bg: '#fef3c7' },
};

const FILTERS: Array<'all' | FormStatus> = ['all', 'draft', 'submitted', 'in_review', 'approved', 'rejected'];

export function MyForms({ onBack }: Props) {
  const { t, i18n } = useTranslation('documents');
  const lang = i18n.language;
  const { user } = useAuth();
  const [forms, setForms] = useState<DocUserForm[]>([]);
  const [templates, setTemplates] = useState<Record<string, DocTemplate>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | FormStatus>('all');

  async function load() {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const [formsRes, tplRes] = await Promise.all([fetchUserForms(user.id), fetchTemplates()]);
    if (formsRes.error) {
      setError(formsRes.error);
      setForms([]);
    } else {
      setForms(formsRes.data ?? []);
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

  const visible = useMemo(
    () => (filter === 'all' ? forms : forms.filter((f) => f.status === filter)),
    [forms, filter],
  );

  const counts = useMemo(() => {
    const c = { total: forms.length, approved: 0, submitted: 0, rejected: 0 };
    for (const f of forms) {
      if (f.status === 'approved') c.approved += 1;
      else if (f.status === 'submitted' || f.status === 'in_review') c.submitted += 1;
      else if (f.status === 'rejected') c.rejected += 1;
    }
    return c;
  }, [forms]);

  function formName(f: DocUserForm): string {
    const tpl = f.template_id ? templates[f.template_id] : undefined;
    return tpl ? localize(tpl.name, lang, tpl.slug) : t('myForms.untitled');
  }

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📁 {t('myForms.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{t('myForms.subtitle')}</p>

      {!user?.id ? (
        <div className="doc-state"><div className="doc-state-icon" aria-hidden="true">🔒</div><div className="doc-state-title">{t('common.signInRequired')}</div></div>
      ) : (
        <>
          {/* Summary — derived from real rows */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
            {[
              { num: counts.total, label: t('myForms.counts.total'), color: '#4338ca' },
              { num: counts.approved, label: t('myForms.counts.approved'), color: '#059669' },
              { num: counts.submitted, label: t('myForms.counts.submitted'), color: '#0ea5e9' },
              { num: counts.rejected, label: t('myForms.counts.rejected'), color: '#dc2626' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: s.color }}>{loading ? '—' : s.num}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div role="group" aria-label={t('myForms.filterLabel')} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {FILTERS.map((f) => (
              <button key={f} className="doc-chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? t('myForms.filterAll') : t(`status.${f}`)}
              </button>
            ))}
          </div>

          <div aria-live="polite">
            {loading ? (
              <div>{[0, 1, 2].map((n) => <div key={n} className="doc-skel" style={{ height: 64, marginBottom: '0.5rem' }} aria-hidden="true" />)}</div>
            ) : error ? (
              <div className="doc-state doc-state-error" role="alert">
                <div className="doc-state-icon" aria-hidden="true">⚠️</div>
                <div className="doc-state-title">{t('common.errorTitle')}</div>
                <p style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>{t('common.errorBody')}</p>
                <button className="doc-btn doc-btn-primary" onClick={() => void load()}><RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}</button>
              </div>
            ) : forms.length === 0 ? (
              <div className="doc-state">
                <div className="doc-state-icon" aria-hidden="true">📭</div>
                <div className="doc-state-title">{t('myForms.emptyTitle')}</div>
                <p style={{ fontSize: '0.8rem' }}>{t('myForms.emptyBody')}</p>
              </div>
            ) : visible.length === 0 ? (
              <div className="doc-state">
                <div className="doc-state-icon" aria-hidden="true">🔍</div>
                <div className="doc-state-title">{t('myForms.noFilterResults')}</div>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {visible.map((f) => {
                  const st = STATUS_STYLE[f.status] ?? STATUS_STYLE.draft;
                  const dateStr = (f.submitted_at ?? f.created_at)?.slice(0, 10) ?? '';
                  return (
                    <li key={f.id} className="doc-template" style={{ cursor: 'default' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{formName(f)}</div>
                        <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                          {dateStr}
                          {f.submission_reference && ` · ${t('fill.refLabel')}: ${f.submission_reference}`}
                        </div>
                        {f.outcome_notes && (
                          <div style={{ fontSize: '0.72rem', color: st.color, marginTop: '0.2rem' }}>{f.outcome_notes}</div>
                        )}
                      </div>
                      <span className="doc-badge" style={{ background: st.bg, color: st.color, border: 'none' }}>{t(`status.${f.status}`)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
