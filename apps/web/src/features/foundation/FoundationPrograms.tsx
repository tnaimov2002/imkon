import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Heart, FileText, ShieldCheck } from 'lucide-react';
import { useFoundationCampaigns } from './useFoundationData';
import { FoundationLoading, FoundationError, FoundationEmpty } from './FoundationStates';
import { GrantApplyDialog } from './FoundationFormDialogs';
import { formatUzs, type FoundationCampaign } from './foundationApi';
import { CATEGORY_META, CATEGORY_KEYS } from './foundationMeta';

interface Props {
  onBack: () => void;
  onDonate: (campaign: FoundationCampaign) => void;
}

function daysLeft(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

export function FoundationPrograms({ onBack, onDonate }: Props) {
  const { t } = useTranslation('foundation');
  const [category, setCategory] = useState<string>('all');
  const { data: campaigns, state, refetch } = useFoundationCampaigns(category === 'all' ? undefined : category);
  const [grantFor, setGrantFor] = useState<FoundationCampaign | null>(null);

  return (
    <div>
      <button type="button" className="fnd-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="fnd-page-title">📋 {t('programs.title')}</h1>
      <p className="fnd-page-sub">{t('programs.subtitle')}</p>

      {/* Category filter */}
      <div className="fnd-filter" role="radiogroup" aria-label={t('programs.filter_label')}>
        {CATEGORY_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={category === key}
            className={`fnd-chip ${category === key ? 'fnd-chip--selected' : ''}`}
            onClick={() => setCategory(key)}
          >
            {key !== 'all' && <span aria-hidden="true">{CATEGORY_META[key]?.emoji} </span>}
            {t(`category.${key}`)}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {state === 'loading' ? (
          <FoundationLoading label={t('programs.loading')} />
        ) : state === 'error' ? (
          <FoundationError title={t('programs.load_error')} retryLabel={t('common.retry')} onRetry={refetch} />
        ) : campaigns.length === 0 ? (
          <FoundationEmpty title={t('programs.empty')} hint={t('programs.empty_hint')} />
        ) : (
          <div className="fnd-list">
            {campaigns.map((c) => {
              const meta = CATEGORY_META[c.category];
              const days = daysLeft(c.expires_at);
              return (
                <article key={c.id} className="fnd-prog-card">
                  <div className="fnd-prog-card__icon" aria-hidden="true">{meta?.emoji ?? '💝'}</div>
                  <div className="fnd-prog-card__body">
                    <div className="fnd-prog-card__head">
                      <h2 className="fnd-prog-card__title">{c.title}</h2>
                      {c.is_verified && (
                        <span className="fnd-badge fnd-badge--verified">
                          <ShieldCheck size={12} aria-hidden="true" /> {t('programs.verified')}
                        </span>
                      )}
                    </div>
                    {c.description_md && <p className="fnd-prog-card__desc">{c.description_md}</p>}

                    <div className="fnd-prog-card__amounts">
                      <strong>{formatUzs(c.raised_amount_uzs)} so'm</strong>
                      <span className="fnd-muted">{t('programs.of_goal', { amount: `${formatUzs(c.goal_amount_uzs)} so'm` })}</span>
                    </div>
                    <div
                      className="fnd-progress"
                      role="progressbar"
                      aria-valuenow={Math.round(c.progress_pct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={t('landing.progress_aria', { pct: Math.round(c.progress_pct) })}
                    >
                      <div
                        className="fnd-progress__bar"
                        style={{ width: `${Math.min(c.progress_pct, 100)}%`, background: meta?.color }}
                      />
                    </div>
                    <div className="fnd-prog-card__facts">
                      <span>{t('programs.progress_pct', { pct: Math.round(c.progress_pct) })}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t('programs.donors', { count: c.donor_count })}</span>
                      {days !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t('programs.days_left', { count: days })}</span>
                        </>
                      )}
                    </div>

                    <div className="fnd-prog-card__actions">
                      <button type="button" className="fnd-btn fnd-btn-primary fnd-btn--sm" onClick={() => onDonate(c)}>
                        <Heart size={14} aria-hidden="true" /> {t('programs.donate')}
                      </button>
                      <button type="button" className="fnd-btn fnd-btn-outline fnd-btn--sm" onClick={() => setGrantFor(c)}>
                        <FileText size={14} aria-hidden="true" /> {t('programs.apply')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <GrantApplyDialog
        programId={grantFor?.id ?? null}
        programTitle={grantFor?.title ?? ''}
        onClose={() => setGrantFor(null)}
      />
    </div>
  );
}
