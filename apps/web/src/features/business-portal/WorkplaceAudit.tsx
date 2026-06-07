import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { BackButton, LoadingState, ErrorState, CompanyOnboarding } from './components';
import { useCompany } from './useCompany';
import {
  AUDIT_QUESTIONS,
  computeAuditScores,
  fetchLatestAudit,
  saveAudit,
  type AuditAnswer,
  type AuditCategory,
  type AuditScores,
  type BizAuditResult,
} from './businessApi';

interface Props {
  onBack: () => void;
}

const ANSWERS: AuditAnswer[] = ['yes', 'partial', 'no'];
const CATEGORIES: AuditCategory[] = ['physical', 'digital', 'policy', 'culture'];

function scoreColor(score: number): string {
  return score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
}

export function WorkplaceAudit({ onBack }: Props) {
  const { t } = useTranslation('business-portal');
  const { company, ownerId, loading, error, needsOnboarding, refetch } = useCompany();

  const [answers, setAnswers] = useState<Record<string, AuditAnswer>>({});
  const [latest, setLatest] = useState<BizAuditResult | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadAudit = useCallback(async () => {
    if (!company) return;
    setLoadingAudit(true);
    setAuditError(null);
    const res = await fetchLatestAudit(company.id);
    if (res.error) setAuditError(res.error);
    else setLatest(res.data);
    setLoadingAudit(false);
  }, [company]);

  useEffect(() => {
    if (company) loadAudit();
  }, [company, loadAudit]);

  const setAnswer = (qid: string, value: AuditAnswer) =>
    setAnswers((prev) => ({ ...prev, [qid]: value }));

  const allAnswered = AUDIT_QUESTIONS.every((q) => answers[q.id] !== undefined);
  const liveScores: AuditScores = computeAuditScores(answers);

  const onSubmit = async () => {
    if (!company || !ownerId) return;
    if (!allAnswered) {
      toast.error(t('audit.incomplete'));
      return;
    }
    setSaving(true);
    const scores = computeAuditScores(answers);
    const res = await saveAudit({ companyId: company.id, ownerId, answers, scores });
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(t('audit.saveError'));
      return;
    }
    toast.success(t('audit.saveSuccess'));
    setLatest(res.data);
    setShowForm(false);
    setAnswers({});
  };

  if (loading) {
    return (<div><BackButton onBack={onBack} /><LoadingState label={t('common.loading')} /></div>);
  }
  if (error) {
    return (<div><BackButton onBack={onBack} /><ErrorState message={error} onRetry={refetch} /></div>);
  }
  if (needsOnboarding) {
    return (<div><BackButton onBack={onBack} /><CompanyOnboarding onCreated={refetch} /></div>);
  }

  const storedByCategory =
    latest && latest.findings && typeof latest.findings === 'object'
      ? ((latest.findings as { by_category?: Record<string, number> }).by_category ?? null)
      : null;

  return (
    <div>
      <BackButton onBack={onBack} />
      <h1 className="biz-page-title">🔍 {t('audit.title')}</h1>
      <p className="biz-fineprint">{t('audit.methodology')}</p>

      {loadingAudit && <LoadingState label={t('common.loading')} />}
      {!loadingAudit && auditError && <ErrorState message={auditError} onRetry={loadAudit} />}

      {!loadingAudit && !auditError && !showForm && (
        <>
          {latest && typeof latest.score === 'number' ? (
            <>
              <div className="biz-score-hero">
                <div className="biz-score-num">
                  {latest.score}
                  <span className="biz-score-denom">/100</span>
                </div>
                <div className="biz-score-label">{t('audit.overallScore')}</div>
                <div className="biz-fineprint">
                  {t('audit.lastAudited', {
                    date: latest.audited_at
                      ? new Date(latest.audited_at).toLocaleDateString()
                      : '',
                  })}
                </div>
              </div>
              {storedByCategory && (
                <div className="biz-list">
                  {CATEGORIES.map((c) => (
                    <div key={c} className="biz-cat-row">
                      <span className="biz-row-title">{t(`audit.category.${c}`)}</span>
                      <span style={{ fontWeight: 800, color: scoreColor(storedByCategory[c] ?? 0) }}>
                        {storedByCategory[c] ?? 0}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="biz-state biz-state-empty" role="status">
              <p style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{t('audit.noAuditTitle')}</p>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('audit.noAuditDesc')}</p>
            </div>
          )}
          <Button className="biz-btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowForm(true)}>
            {latest ? t('audit.redo') : t('audit.start')}
          </Button>
        </>
      )}

      {showForm && (
        <div className="biz-section">
          {CATEGORIES.map((category) => (
            <fieldset key={category} className="biz-fieldset">
              <legend className="biz-legend">{t(`audit.category.${category}`)}</legend>
              {AUDIT_QUESTIONS.filter((q) => q.category === category).map((q) => (
                <div key={q.id} className="biz-q">
                  <p className="biz-q-text" id={`q-${q.id}`}>{t(`audit.questions.${q.id}`)}</p>
                  <div className="biz-q-options" role="radiogroup" aria-labelledby={`q-${q.id}`}>
                    {ANSWERS.map((ans) => {
                      const checked = answers[q.id] === ans;
                      return (
                        <label key={ans} className={`biz-q-opt ${checked ? 'biz-q-opt-on' : ''}`}>
                          <input
                            type="radio"
                            name={q.id}
                            value={ans}
                            checked={checked}
                            onChange={() => setAnswer(q.id, ans)}
                            className="sr-only"
                          />
                          {t(`audit.answer.${ans}`)}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </fieldset>
          ))}

          <div className="biz-callout" aria-live="polite">
            <div className="biz-callout-title">{t('audit.livePreview')}</div>
            <div className="biz-callout-value">{liveScores.overall}/100</div>
            <div className="biz-fineprint">
              {allAnswered ? t('audit.readyToSave') : t('audit.answerAll')}
            </div>
          </div>

          <div className="biz-form-row" style={{ marginTop: '0.75rem' }}>
            <Button variant="outline" onClick={() => { setShowForm(false); setAnswers({}); }}>
              {t('common.cancel')}
            </Button>
            <Button className="biz-btn-primary" isLoading={saving} disabled={!allAnswered} onClick={onSubmit}>
              {t('audit.save')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
