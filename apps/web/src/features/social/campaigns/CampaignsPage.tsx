import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Heart, Shield, Clock, Search, AlertCircle, Loader2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchCampaigns,
  createDonation,
  getSocialErrorMessage,
  type Campaign,
} from '../socialApi';
import '../social.css';

const CATEGORY_META: Record<string, { emoji: string; color: string }> = {
  medical: { emoji: '🏥', color: '#f43f5e' },
  equipment: { emoji: '♿', color: '#6366f1' },
  education: { emoji: '📚', color: '#0ea5e9' },
  housing: { emoji: '🏠', color: '#f59e0b' },
};

const DONATION_PRESETS = [20_000, 50_000, 100_000, 500_000] as const;

function formatMoney(uzs: number): string {
  if (uzs >= 1_000_000) return (uzs / 1_000_000).toFixed(1) + ' mln';
  if (uzs >= 1_000) return (uzs / 1_000).toFixed(0) + ' ming';
  return uzs.toLocaleString();
}

function daysLeft(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

interface Props {
  onBack: () => void;
}

type LoadState = 'loading' | 'ready' | 'error';

export function CampaignsPage({ onBack }: Props) {
  const { t } = useTranslation('social');
  const { session } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Detail + donate dialogs
  const [detail, setDetail] = useState<Campaign | null>(null);
  const [donateFor, setDonateFor] = useState<Campaign | null>(null);
  const [amount, setAmount] = useState('');
  const [donateAnonymous, setDonateAnonymous] = useState(false);
  const [donating, setDonating] = useState(false);

  const load = useCallback(() => {
    setState('loading');
    fetchCampaigns()
      .then((rows) => {
        setCampaigns(rows);
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchCampaigns failed:', getSocialErrorMessage(err));
        setState('error');
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = campaigns.filter((c) => {
    if (filter !== 'all' && c.category !== filter) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openDonate = useCallback(
    (c: Campaign) => {
      if (!session?.user?.id) {
        toast.error(t('common.sign_in_required'));
        return;
      }
      setDonateFor(c);
      setAmount('');
      setDonateAnonymous(false);
      setDetail(null);
    },
    [session?.user?.id, t]
  );

  const submitDonation = useCallback(async () => {
    if (!donateFor) return;
    const value = Number(amount.replace(/\s/g, ''));
    if (!Number.isFinite(value) || value <= 0) {
      toast.error(t('campaigns.donate_dialog.amount_invalid'));
      return;
    }

    setDonating(true);
    try {
      await createDonation({
        campaignId: donateFor.id,
        amountUzs: Math.round(value),
        isAnonymous: donateAnonymous,
      });
      toast.success(t('campaigns.donate_dialog.success'));
      setDonateFor(null);
      load(); // refresh donor counts from the server
    } catch (err) {
      const msg = getSocialErrorMessage(err);
      console.error('createDonation failed:', msg);
      toast.error(
        msg === 'donor_not_resolved'
          ? t('campaigns.donate_dialog.donor_error')
          : t('campaigns.donate_dialog.error')
      );
    } finally {
      setDonating(false);
    }
  }, [donateFor, amount, donateAnonymous, t, load]);

  return (
    <div style={{ maxWidth: 850, margin: '0 auto', padding: '2rem 1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827' }}>{t('campaigns.title')}</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{t('campaigns.count', { count: campaigns.length })}</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9ca3af' }} aria-hidden="true" />
          <input
            className="soc-field__input"
            style={{ paddingLeft: 36 }}
            placeholder={t('campaigns.search_placeholder')}
            aria-label={t('campaigns.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="soc-radio-group" role="radiogroup" aria-label={t('campaigns.title')}>
          <button
            type="button" role="radio" aria-checked={filter === 'all'}
            className={`soc-radio-item ${filter === 'all' ? 'soc-radio-item--selected' : ''}`}
            onClick={() => setFilter('all')}
          >
            {t('campaigns.filter_all')}
          </button>
          {Object.entries(CATEGORY_META).map(([key, { emoji }]) => (
            <button
              key={key}
              type="button" role="radio" aria-checked={filter === key}
              className={`soc-radio-item ${filter === key ? 'soc-radio-item--selected' : ''}`}
              onClick={() => setFilter(key)}
            >
              <span aria-hidden="true">{emoji} </span>{t(`campaigns.category.${key}`)}
            </button>
          ))}
        </div>
      </div>

      {/* List / states */}
      <div aria-live="polite">
        {state === 'loading' ? (
          <div className="soc-state">
            <div className="soc-state__spinner" aria-hidden="true" />
            {t('campaigns.loading')}
          </div>
        ) : state === 'error' ? (
          <div className="soc-state">
            <AlertCircle style={{ width: 48, height: 48, margin: '0 auto', color: 'var(--soc-rose-500)' }} aria-hidden="true" />
            <p className="soc-state__title">{t('campaigns.load_error')}</p>
            <button type="button" className="soc-btn soc-btn--secondary soc-btn--sm" style={{ marginTop: '0.75rem' }} onClick={load}>
              {t('common.retry')}
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="soc-state">
            <Heart style={{ width: 48, height: 48, margin: '0 auto', color: '#d1d5db' }} aria-hidden="true" />
            <p className="soc-state__title">{t('campaigns.empty')}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filtered.map((c) => {
              const cat = CATEGORY_META[c.category];
              const days = daysLeft(c.expires_at);
              return (
                <div key={c.id} className="soc-vol-card" style={{ cursor: 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827' }}>{c.title}</h3>
                        {c.is_verified && (
                          <span className="soc-badge soc-badge--verified">
                            <Shield style={{ width: 12, height: 12 }} aria-hidden="true" /> {t('campaigns.verified')}
                          </span>
                        )}
                      </div>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', padding: '0.125rem 0.5rem', borderRadius: 6, background: '#f3f4f6', color: '#4b5563' }}>
                        <span aria-hidden="true">{cat?.emoji} </span>{t(`campaigns.category.${c.category}`, { defaultValue: c.category })}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                      <Clock style={{ width: 14, height: 14 }} aria-hidden="true" />
                      {t('campaigns.days_left', { count: days })}
                    </div>
                  </div>

                  {c.description_md && (
                    <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.6, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {c.description_md}
                    </p>
                  )}

                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.375rem' }}>
                      <span style={{ fontWeight: 700, color: '#111827' }}>{t('campaigns.raised', { amount: formatMoney(c.raised_amount_uzs) })}</span>
                      <span style={{ color: '#9ca3af' }}>{t('campaigns.goal', { amount: formatMoney(c.goal_amount_uzs) })}</span>
                    </div>
                    <div style={{ height: 10, background: '#f3f4f6', borderRadius: 5, overflow: 'hidden' }}>
                      <div
                        role="progressbar"
                        aria-valuenow={Math.round(c.progress_pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        style={{ height: '100%', borderRadius: 5, transition: 'width 0.5s', width: `${Math.min(c.progress_pct, 100)}%`, background: `linear-gradient(90deg, ${cat?.color ?? '#f59e0b'}, ${cat?.color ?? '#d97706'})` }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                      <span>{t('campaigns.progress_pct', { pct: c.progress_pct })}</span>
                      <span>{t('campaigns.donors', { count: c.donor_count })}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="soc-btn soc-btn--primary soc-btn--sm"
                      style={{ flex: 1, background: `linear-gradient(135deg, ${cat?.color ?? '#f59e0b'}, ${cat?.color ?? '#d97706'})` }}
                      onClick={() => openDonate(c)}
                    >
                      <Heart style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('campaigns.donate')}
                    </button>
                    <button type="button" className="soc-btn soc-btn--secondary soc-btn--sm" onClick={() => setDetail(c)}>
                      {t('campaigns.details')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog isOpen={detail !== null} onClose={() => setDetail(null)} title={t('campaigns.detail.title')} size="lg">
        {detail && (
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#111827', marginBottom: '0.5rem' }}>{detail.title}</h3>
            <div style={{ marginBottom: '0.75rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', padding: '0.125rem 0.5rem', borderRadius: 6, background: '#f3f4f6', color: '#4b5563' }}>
                <span aria-hidden="true">{CATEGORY_META[detail.category]?.emoji} </span>
                {t(`campaigns.category.${detail.category}`, { defaultValue: detail.category })}
              </span>
            </div>
            {detail.description_md && (
              <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.7, marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
                {detail.description_md}
              </p>
            )}
            <div className="soc-confirm__detail">
              <div className="soc-confirm__detail-row">
                <span className="soc-confirm__detail-label">{t('campaigns.detail.raised_of_goal', { raised: formatMoney(detail.raised_amount_uzs), goal: formatMoney(detail.goal_amount_uzs) })}</span>
              </div>
              <div className="soc-confirm__detail-row">
                <span className="soc-confirm__detail-label">{t('campaigns.donors', { count: detail.donor_count })}</span>
                <span className="soc-confirm__detail-value">{t('campaigns.days_left', { count: daysLeft(detail.expires_at) })}</span>
              </div>
            </div>
            {detail.is_verified && (
              <div style={{ background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: 12, padding: '0.75rem 1rem', fontSize: '0.8125rem', color: '#166534', marginBottom: '1rem' }}>
                <Shield style={{ width: 14, height: 14, display: 'inline', marginRight: 4 }} aria-hidden="true" />
                {t('campaigns.detail.verified_note')}
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="soc-btn soc-btn--secondary" onClick={() => setDetail(null)}>
                {t('campaigns.detail.close')}
              </button>
              <button type="button" className="soc-btn soc-btn--primary" style={{ flex: 1 }} onClick={() => openDonate(detail)}>
                <Heart style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('campaigns.detail.donate')}
              </button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Donate dialog */}
      <Dialog
        isOpen={donateFor !== null}
        onClose={() => (donating ? undefined : setDonateFor(null))}
        title={donateFor ? t('campaigns.donate_dialog.title', { title: donateFor.title }) : ''}
        size="md"
      >
        {donateFor && (
          <div>
            <div className="soc-amount-presets">
              {DONATION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`soc-radio-item ${Number(amount) === preset ? 'soc-radio-item--selected' : ''}`}
                  onClick={() => setAmount(String(preset))}
                >
                  {t('campaigns.donate_dialog.preset', { amount: formatMoney(preset) })}
                </button>
              ))}
            </div>
            <div className="soc-field">
              <label className="soc-field__label" htmlFor="donate-amount">{t('campaigns.donate_dialog.amount_label')}</label>
              <input
                id="donate-amount"
                className="soc-field__input"
                type="number"
                min={1}
                inputMode="numeric"
                placeholder={t('campaigns.donate_dialog.amount_placeholder')}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
              <input type="checkbox" checked={donateAnonymous} onChange={(e) => setDonateAnonymous(e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('campaigns.donate_dialog.anonymous_label')} />
              <span>
                <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('campaigns.donate_dialog.anonymous_label')}</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('campaigns.donate_dialog.anonymous_desc')}</span>
              </span>
            </label>
            <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '1rem', lineHeight: 1.5 }}>
              {t('campaigns.donate_dialog.note')}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="soc-btn soc-btn--secondary" onClick={() => setDonateFor(null)} disabled={donating}>
                {t('common.cancel')}
              </button>
              <button type="button" className="soc-btn soc-btn--primary" style={{ flex: 1 }} onClick={submitDonation} disabled={donating}>
                {donating ? (
                  <>
                    <Loader2 style={{ width: 16, height: 16 }} aria-hidden="true" className="soc-spin" />
                    {t('campaigns.donate_dialog.submitting')}
                  </>
                ) : (
                  <>
                    <Heart style={{ width: 16, height: 16 }} aria-hidden="true" />
                    {t('campaigns.donate_dialog.confirm')}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
