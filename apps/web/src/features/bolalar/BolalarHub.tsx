/**
 * BolalarHub — Landing page for Children with Disabilities module.
 *
 * Stats are derived from real data the signed-in parent owns (their registered
 * children) plus real public catalog counts (support groups, parenting
 * resources). No fabricated platform-scale counters.
 */
import { useTranslation } from 'react-i18next';
import {
  Heart,
  TrendingUp,
  Stethoscope,
  GraduationCap,
  Users,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Baby,
} from 'lucide-react';
import { useChildren, useSupportGroups, useParentResources } from './useBolalarData';

interface BolalarHubProps {
  onGoProfiles: () => void;
  onGoTracker: () => void;
  onGoTherapy: () => void;
  onGoEducation: () => void;
  onGoCommunity: () => void;
}

export function BolalarHub({
  onGoProfiles,
  onGoTracker,
  onGoTherapy,
  onGoEducation,
  onGoCommunity,
}: BolalarHubProps) {
  const { t } = useTranslation('bolalar');
  const { data: children, loading: childrenLoading } = useChildren();
  const { groups, loading: groupsLoading } = useSupportGroups();
  const { data: resources, loading: resourcesLoading } = useParentResources();

  const stats = [
    {
      key: 'children',
      icon: '👶',
      value: children.length,
      loading: childrenLoading,
      label: t('hero.stats.children'),
    },
    {
      key: 'groups',
      icon: '🤝',
      value: groups.length,
      loading: groupsLoading,
      label: t('hero.stats.groups'),
    },
    {
      key: 'resources',
      icon: '📚',
      value: resources.length,
      loading: resourcesLoading,
      label: t('hero.stats.resources'),
    },
  ];

  return (
    <div className="bolalar-hub">
      {/* Hero */}
      <section className="bolalar-hero" aria-labelledby="bolalar-title">
        <div className="bolalar-hero__content">
          <div className="bolalar-hero__badge">
            <Heart className="h-4 w-4" aria-hidden="true" />
            <span>{t('hero.badge')}</span>
          </div>
          <h1 id="bolalar-title" className="bolalar-hero__title">
            {t('hero.title')}
          </h1>
          <p className="bolalar-hero__subtitle">{t('hero.subtitle')}</p>
          <div className="bolalar-hero__stats">
            {stats.map((stat) => (
              <div key={stat.key} className="bolalar-hero__stat">
                <span className="bolalar-hero__stat-icon" aria-hidden="true">
                  {stat.icon}
                </span>
                <span className="bolalar-hero__stat-value">
                  {stat.loading ? '—' : stat.value}
                </span>
                <span className="bolalar-hero__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bolalar-hero__art" aria-hidden="true">
          <Sparkles className="h-24 w-24 bolalar-hero__sparkle" />
        </div>
      </section>

      {/* Feature Cards */}
      <section className="bolalar-features" aria-label={t('hero.featuresLabel')}>
        <div className="bolalar-features__grid">
          {/* Profiles Card */}
          <button className="bolalar-card" onClick={onGoProfiles} aria-label={t('cards.profiles.title')}>
            <div className="bolalar-card__icon bolalar-card__icon--teal">
              <Baby className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="bolalar-card__title">{t('cards.profiles.title')}</h2>
            <p className="bolalar-card__desc">{t('cards.profiles.desc')}</p>
            <div className="bolalar-card__footer">
              <span>{t('cards.profiles.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          {/* Tracker Card */}
          <button className="bolalar-card" onClick={onGoTracker} aria-label={t('cards.tracker.title')}>
            <div className="bolalar-card__icon bolalar-card__icon--teal">
              <TrendingUp className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="bolalar-card__title">{t('cards.tracker.title')}</h2>
            <p className="bolalar-card__desc">{t('cards.tracker.desc')}</p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">{t('areas.speech')}</span>
              <span className="bolalar-tag">{t('areas.motor')}</span>
              <span className="bolalar-tag">{t('areas.social')}</span>
              <span className="bolalar-tag">{t('areas.cognitive')}</span>
            </div>
            <div className="bolalar-card__footer">
              <span>{t('cards.tracker.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          {/* Therapy Card */}
          <button className="bolalar-card" onClick={onGoTherapy} aria-label={t('cards.therapy.title')}>
            <div className="bolalar-card__icon bolalar-card__icon--rose">
              <Stethoscope className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="bolalar-card__title">{t('cards.therapy.title')}</h2>
            <p className="bolalar-card__desc">{t('cards.therapy.desc')}</p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">{t('cards.therapy.tag1')}</span>
              <span className="bolalar-tag">{t('cards.therapy.tag2')}</span>
              <span className="bolalar-tag">{t('cards.therapy.tag3')}</span>
            </div>
            <div className="bolalar-card__footer">
              <span>{t('cards.therapy.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          {/* Education Card */}
          <button className="bolalar-card" onClick={onGoEducation} aria-label={t('cards.education.title')}>
            <div className="bolalar-card__icon bolalar-card__icon--blue">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="bolalar-card__title">{t('cards.education.title')}</h2>
            <p className="bolalar-card__desc">{t('cards.education.desc')}</p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">{t('cards.education.tag1')}</span>
              <span className="bolalar-tag">{t('cards.education.tag2')}</span>
              <span className="bolalar-tag">{t('cards.education.tag3')}</span>
            </div>
            <div className="bolalar-card__footer">
              <span>{t('cards.education.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          {/* Community Card */}
          <button className="bolalar-card" onClick={onGoCommunity} aria-label={t('cards.community.title')}>
            <div className="bolalar-card__icon bolalar-card__icon--amber">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="bolalar-card__title">{t('cards.community.title')}</h2>
            <p className="bolalar-card__desc">{t('cards.community.desc')}</p>
            <div className="bolalar-card__tags">
              <span className="bolalar-tag">{t('cards.community.tag1')}</span>
              <span className="bolalar-tag">{t('cards.community.tag2')}</span>
              <span className="bolalar-tag">{t('cards.community.tag3')}</span>
            </div>
            <div className="bolalar-card__footer">
              <span>{t('cards.community.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* Privacy note — honest, no unverifiable encryption/GDPR guarantees */}
      <section className="bolalar-trust" aria-label={t('privacy.label')}>
        <ShieldCheck className="h-6 w-6 bolalar-trust__icon" aria-hidden="true" />
        <div>
          <h3 className="bolalar-trust__title">{t('privacy.title')}</h3>
          <p className="bolalar-trust__desc">{t('privacy.desc')}</p>
        </div>
      </section>
    </div>
  );
}
