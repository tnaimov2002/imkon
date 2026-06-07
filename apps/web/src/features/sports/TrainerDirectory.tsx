/**
 * TrainerDirectory — specialized trainers from real sp_trainers.
 *
 * Booking is honest: there is no trainer-booking table and the schema carries
 * no trainer contact fields, so "Request a session" records a real personal
 * notification (booking request) rather than fabricating a confirmation or
 * inventing a phone/email. See audit/raw/shared-requests-sports.md.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Star, MapPin, Clock, Shield, Search, CheckCircle2, Info } from 'lucide-react';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useTrainers } from './useSportsData';
import { bookTrainer, type TrainerRow } from './sportsApi';
import { localizedList } from './localized';
import { formatUzs, SportsError, SportsEmpty, SportsSkeletonGrid } from './sportsShared';

interface Props {
  onBack: () => void;
}

type FilterKey = 'all' | 'online' | 'verified';
const FILTER_KEYS: FilterKey[] = ['all', 'online', 'verified'];

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function TrainerDirectory({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { user } = useAuth();
  const { data: trainers, loading, error, refetch } = useTrainers();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');
  const [bookTarget, setBookTarget] = useState<TrainerRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trainers.filter((tr) => {
      if (q) {
        const hay = `${tr.full_name} ${localizedList(tr.specializations, lang).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filter === 'online') return tr.offers_online;
      if (filter === 'verified') return tr.verified;
      return true;
    });
  }, [trainers, search, filter, lang]);

  async function handleBook() {
    if (!bookTarget) return;
    if (!user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setSubmitting(true);
    const title = t('trainers.notification_title');
    const body = t('trainers.notification_body', { name: bookTarget.full_name });
    const res = await bookTrainer({
      user_id: user.id,
      trainer_id: bookTarget.id,
      trainer_name: bookTarget.full_name,
      title,
      body,
    });
    setSubmitting(false);
    if (res.error) {
      toast.error(t('trainers.book_error'), { description: res.error });
      return;
    }
    toast.success(t('trainers.book_success'));
    setBookTarget(null);
  }

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('trainers.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        {t('trainers.subtitle')}
      </p>

      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search
          size={16}
          aria-hidden="true"
          style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }}
        />
        <input
          type="search"
          placeholder={t('trainers.search_placeholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 1rem 0.7rem 2.5rem',
            borderRadius: '12px',
            border: '1.5px solid #d1d5db',
            fontSize: '0.85rem',
            minHeight: '44px',
            outline: 'none',
          }}
          aria-label={t('trainers.search_placeholder')}
        />
      </div>

      <div className="sp-filters" role="group" aria-label={t('common.search')} style={{ marginBottom: '1.5rem' }}>
        {FILTER_KEYS.map((f) => (
          <button
            key={f}
            type="button"
            className={`sp-filter-chip ${filter === f ? 'active' : ''}`}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {t(`trainers.filters.${f}`)}
          </button>
        ))}
      </div>

      {loading && <SportsSkeletonGrid count={4} label={t('common.loading')} />}

      {!loading && error && (
        <SportsError
          title={t('states.error_title')}
          description={t('states.error_desc')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      )}

      {!loading && !error && filtered.length === 0 && (
        <SportsEmpty title={t('states.empty_title')} description={t('states.empty_desc')} />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="sp-trainer-grid">
          {filtered.map((tr) => {
            const specs = localizedList(tr.specializations, lang);
            const perSession = tr.pricing?.per_session_uzs ?? null;
            return (
              <div key={tr.id} className="sp-trainer-card" style={{ cursor: 'default' }}>
                <div className="sp-trainer-avatar" aria-hidden="true">
                  {initials(tr.full_name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="sp-trainer-name">{tr.full_name}</div>
                    {tr.verified && (
                      <Shield size={14} style={{ color: '#047857' }} aria-label={t('common.verified')} />
                    )}
                  </div>
                  <div className="sp-trainer-spec">{specs.join(', ')}</div>
                  <div className="sp-trainer-meta">
                    {Number(tr.rating) > 0 && (
                      <span className="sp-trainer-rating">
                        <Star size={13} fill="#f59e0b" aria-hidden="true" /> {Number(tr.rating).toFixed(1)}
                        {tr.review_count != null && ` (${tr.review_count})`}
                      </span>
                    )}
                    {tr.location && (
                      <span className="sp-trainer-meta-item">
                        <MapPin size={12} aria-hidden="true" /> {tr.location}
                      </span>
                    )}
                    {tr.years_experience != null && (
                      <span className="sp-trainer-meta-item">
                        <Clock size={12} aria-hidden="true" /> {t('trainers.years_experience', { count: tr.years_experience })}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    {tr.offers_online && <span className="sp-badge">{t('common.online')}</span>}
                    {tr.offers_in_person && <span className="sp-badge">{t('common.in_person')}</span>}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.75rem',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    {perSession != null && (
                      <span className="sp-trainer-price">
                        {t('trainers.per_session', { price: formatUzs(perSession) })}
                      </span>
                    )}
                    <button
                      type="button"
                      className="sp-btn sp-btn-primary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.78rem' }}
                      onClick={() => setBookTarget(tr)}
                    >
                      {t('trainers.book')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking confirm dialog (honest record, no fake confirmation) */}
      <Dialog
        isOpen={bookTarget !== null}
        onClose={() => !submitting && setBookTarget(null)}
        title={bookTarget ? t('trainers.book_dialog_title', { name: bookTarget.full_name }) : ''}
        description={t('trainers.book_dialog_desc')}
        size="md"
      >
        {bookTarget && (
          <div>
            <div
              style={{
                display: 'flex',
                gap: '0.6rem',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '0.85rem 1rem',
                color: '#1e40af',
                fontSize: '0.82rem',
                lineHeight: 1.45,
                marginBottom: '1.25rem',
              }}
            >
              <Info size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <span>{t('trainers.book_note')}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="sp-btn sp-btn-outline"
                onClick={() => setBookTarget(null)}
                disabled={submitting}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-primary"
                onClick={() => void handleBook()}
                disabled={submitting}
              >
                <CheckCircle2 size={16} aria-hidden="true" /> {t('trainers.book_submit')}
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
