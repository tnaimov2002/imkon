/**
 * OilaHub — Family Hub landing with 4 feature cards.
 *
 * - Feature-card counts are derived from REAL per-user counts (useOilaStats),
 *   not hardcoded placeholders. Loading shows a subtle skeleton; counts are
 *   honest zeros when the account has no data.
 * - The hero "platform totals" block was removed: those were fabricated
 *   marketing counters presented as live metrics. Nothing invented is shown.
 * - The trust banner no longer claims end-to-end "encryption". It states the
 *   ACTUAL guarantee: rows are private to the signed-in account and protected by
 *   Supabase Row Level Security (user_id = auth.uid()). No false security claim.
 * - Fully internationalised via the `oila` namespace.
 */
import { useTranslation } from 'react-i18next';
import { Users, Calendar, FolderOpen, MessageCircle, Heart, ShieldCheck, ArrowRight } from 'lucide-react';
import { useOilaStats } from './useOilaData';

interface OilaHubProps {
  onGoMembers: () => void;
  onGoCalendar: () => void;
  onGoResources: () => void;
  onGoChat: () => void;
}

export function OilaHub({ onGoMembers, onGoCalendar, onGoResources, onGoChat }: OilaHubProps) {
  const { t } = useTranslation('oila');
  const { data: stats, loading } = useOilaStats();

  const countLabel = (value: number, key: string): string =>
    loading ? t('hub.loadingCount') : t(key, { count: value });

  return (
    <div className="oila-hub">
      {/* Hero Section */}
      <section className="oila-hero" aria-labelledby="oila-title">
        <div className="oila-hero__content">
          <div className="oila-hero__badge">
            <Heart className="h-4 w-4" aria-hidden="true" />
            <span>{t('hub.badge')}</span>
          </div>
          <h1 id="oila-title" className="oila-hero__title">
            {t('hub.heroTitle')}
          </h1>
          <p className="oila-hero__subtitle">{t('hub.heroSubtitle')}</p>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="oila-features" aria-label={t('hub.featuresLabel')}>
        <div className="oila-features__grid">
          {/* Members Card */}
          <button className="oila-card oila-card--members" onClick={onGoMembers} aria-label={t('hub.membersAria')}>
            <div className="oila-card__icon oila-card__icon--blue">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="oila-card__title">{t('hub.membersTitle')}</h2>
            <p className="oila-card__desc">{t('hub.membersDesc')}</p>
            <div className="oila-card__meta">
              <span className="oila-card__count" aria-busy={loading}>
                {countLabel(stats.members, 'hub.membersCount')}
              </span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" aria-hidden="true" />
            </div>
          </button>

          {/* Calendar Card */}
          <button className="oila-card oila-card--calendar" onClick={onGoCalendar} aria-label={t('hub.calendarAria')}>
            <div className="oila-card__icon oila-card__icon--green">
              <Calendar className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="oila-card__title">{t('hub.calendarTitle')}</h2>
            <p className="oila-card__desc">{t('hub.calendarDesc')}</p>
            <div className="oila-card__meta">
              <span className="oila-card__count" aria-busy={loading}>
                {countLabel(stats.upcomingEvents, 'hub.calendarCount')}
              </span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" aria-hidden="true" />
            </div>
          </button>

          {/* Resources Card */}
          <button className="oila-card oila-card--resources" onClick={onGoResources} aria-label={t('hub.resourcesAria')}>
            <div className="oila-card__icon oila-card__icon--amber">
              <FolderOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="oila-card__title">{t('hub.resourcesTitle')}</h2>
            <p className="oila-card__desc">{t('hub.resourcesDesc')}</p>
            <div className="oila-card__meta">
              <span className="oila-card__count" aria-busy={loading}>
                {countLabel(stats.resources, 'hub.resourcesCount')}
              </span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" aria-hidden="true" />
            </div>
          </button>

          {/* Chat Card */}
          <button className="oila-card oila-card--chat" onClick={onGoChat} aria-label={t('hub.chatAria')}>
            <div className="oila-card__icon oila-card__icon--purple">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="oila-card__title">{t('hub.chatTitle')}</h2>
            <p className="oila-card__desc">{t('hub.chatDesc')}</p>
            <div className="oila-card__meta">
              <span className="oila-card__count" aria-busy={loading}>
                {countLabel(stats.messages, 'hub.chatCount')}
              </span>
              <ArrowRight className="h-4 w-4 oila-card__arrow" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* Privacy Banner — accurate, RLS-backed statement (no false encryption claim) */}
      <section className="oila-trust" aria-label={t('hub.privacyAriaLabel')}>
        <div className="oila-trust__content">
          <ShieldCheck className="h-6 w-6 oila-trust__icon" aria-hidden="true" />
          <div>
            <h3 className="oila-trust__title">{t('hub.privacyTitle')}</h3>
            <p className="oila-trust__desc">{t('hub.privacyDesc')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
