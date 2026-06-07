import { useTranslation } from 'react-i18next';
import { Star, CreditCard, Heart, CheckCircle2, Tag, Crown } from 'lucide-react';
import { localize } from './premiumApi';
import type { PremiumData } from './usePremiumData';

interface Props {
  data: PremiumData;
  onGoPlans: () => void;
  onGoBilling: () => void;
}

interface Benefit {
  icon: string;
  title: string;
  desc: string;
}

/** Pull a localized string array from the i18n catalog safely. */
function useList(t: ReturnType<typeof useTranslation<'premium'>>['t'], key: string): string[] {
  const value = t(key, { returnObjects: true }) as unknown;
  return Array.isArray(value) ? (value as string[]) : [];
}

export function PremiumLanding({ data, onGoPlans, onGoBilling }: Props) {
  const { t, i18n } = useTranslation('premium');
  const lang = i18n.language;
  const { plans, subscription } = data;

  const benefitsRaw = t('landing.benefits', { returnObjects: true }) as unknown;
  const benefits: Benefit[] = Array.isArray(benefitsRaw) ? (benefitsRaw as Benefit[]) : [];
  const freeFeatures = useList(t, 'landing.freeFeatures');
  const discountItems = useList(t, 'landing.discounts');

  const currentPlan = subscription
    ? plans.find((p) => p.id === subscription.plan_id)
    : undefined;

  return (
    <div>
      {/* Hero — section landmark (NOT banner; the app shell owns the page banner) */}
      <section className="prem-hero" aria-labelledby="prem-hero-heading">
        <div className="prem-hero-badge">
          <Star size={14} aria-hidden="true" /> {t('landing.brand')}
        </div>
        <h1 id="prem-hero-heading" className="prem-hero-title">{t('landing.heroTitle')}</h1>
        <p className="prem-hero-sub">{t('landing.heroSub')}</p>

        {currentPlan && (
          <div className="prem-hero-current" role="status">
            <Crown size={14} aria-hidden="true" />
            {t('landing.youHave', { plan: localize(currentPlan.name, lang, currentPlan.slug) })}
          </div>
        )}

        <div className="prem-hero-actions">
          <button
            type="button"
            className="prem-btn prem-hero-btn-light"
            onClick={onGoPlans}
          >
            <Star size={16} aria-hidden="true" /> {t('landing.viewPlans')}
          </button>
          <button
            type="button"
            className="prem-btn prem-hero-btn-ghost"
            onClick={onGoBilling}
          >
            <CreditCard size={16} aria-hidden="true" /> {t('landing.billing')}
          </button>
        </div>
      </section>

      {/* Ethical notice — IMKON stays free */}
      <div className="prem-notice" role="note">
        <Heart size={18} aria-hidden="true" className="prem-notice-icon" />
        <div>
          <div className="prem-notice-title">{t('landing.freeAlwaysTitle')}</div>
          <div className="prem-notice-desc">{t('landing.freeAlwaysDesc')}</div>
        </div>
      </div>

      {/* Plus benefits */}
      <div className="prem-section">
        <h2 className="prem-section-title">
          <Star size={18} aria-hidden="true" /> {t('landing.benefitsTitle')}
        </h2>
        <div className="prem-benefit-grid">
          {benefits.map((b) => (
            <div key={b.title} className="prem-benefit">
              <div className="prem-benefit-emoji" aria-hidden="true">{b.icon}</div>
              <div className="prem-benefit-title">{b.title}</div>
              <div className="prem-benefit-desc">{b.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Always free */}
      <div className="prem-section">
        <h2 className="prem-section-title">{t('landing.freeTitle')}</h2>
        <ul className="prem-free-list">
          {freeFeatures.map((f) => (
            <li key={f}>
              <CheckCircle2 size={14} aria-hidden="true" /> {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Discounts */}
      <div className="prem-section">
        <h2 className="prem-section-title">
          <Tag size={18} aria-hidden="true" /> {t('landing.discountsTitle')}
        </h2>
        <div className="prem-discount-box">
          <ul className="prem-discount-bullets">
            {discountItems.map((d) => (
              <li key={d}>
                <Tag size={13} aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoPlans}
        className="prem-btn prem-btn-primary"
        style={{ width: '100%' }}
      >
        <Star size={16} aria-hidden="true" /> {t('landing.startTrialCta')}
      </button>
    </div>
  );
}
