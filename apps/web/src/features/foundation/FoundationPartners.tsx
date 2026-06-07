import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Handshake, Info } from 'lucide-react';
import { PartnershipInquiryDialog } from './FoundationFormDialogs';

interface Props {
  onBack: () => void;
}

const TIER_KEYS = ['bronze', 'silver', 'gold', 'platinum'] as const;
const TIER_EMOJI: Record<(typeof TIER_KEYS)[number], string> = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  platinum: '💎',
};

export function FoundationPartners({ onBack }: Props) {
  const { t } = useTranslation('foundation');
  const [inquiryOpen, setInquiryOpen] = useState(false);

  return (
    <div>
      <button type="button" className="fnd-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="fnd-page-title">🤝 {t('partners.title')}</h1>
      <p className="fnd-page-sub">{t('partners.subtitle')}</p>

      {/* Partnership tiers — presentation content (program descriptions), not fabricated data */}
      <section aria-labelledby="fnd-tiers-heading" className="fnd-section">
        <h2 id="fnd-tiers-heading" className="fnd-section-title">🏅 {t('partners.tiers_title')}</h2>
        <div className="fnd-card-grid">
          {TIER_KEYS.map((tier) => (
            <div key={tier} className="fnd-tier-card">
              <div className="fnd-tier-card__name">
                <span aria-hidden="true">{TIER_EMOJI[tier]} </span>{t(`partners.tiers.${tier}.name`)}
              </div>
              <div className="fnd-tier-card__range">{t(`partners.tiers.${tier}.range`)}</div>
              <ul className="fnd-tier-card__features">
                {(t(`partners.tiers.${tier}.features`, { returnObjects: true }) as string[]).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Honest: we do not fabricate a current-partners roster */}
      <section aria-labelledby="fnd-current-partners" className="fnd-section">
        <h2 id="fnd-current-partners" className="fnd-section-title">🏢 {t('partners.current_title')}</h2>
        <div className="fnd-notice">
          <Info size={18} aria-hidden="true" />
          <p>{t('partners.current_pending')}</p>
        </div>
      </section>

      <div className="fnd-section-foot">
        <button type="button" className="fnd-btn fnd-btn-primary" onClick={() => setInquiryOpen(true)}>
          <Handshake size={16} aria-hidden="true" /> {t('partners.inquiry_cta')}
        </button>
      </div>

      <PartnershipInquiryDialog isOpen={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
}
