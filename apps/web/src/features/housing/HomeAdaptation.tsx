import { useState } from 'react';
import { ArrowLeft, CheckCircle, Phone, Star, AlertCircle, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SkeletonCard } from '@/components/ui';
import { useAdaptationServices } from './useHousingData';
import { localized } from './localized';
import { formatUzs, ratingValue, serviceEmoji } from './format';
import { InquiryDialog } from './InquiryDialog';
import type { AdaptationServiceRow } from './housingApi';

interface Props {
  onBack: () => void;
}

export function HomeAdaptation({ onBack }: Props) {
  const { t, i18n } = useTranslation('housing');
  const lang = i18n.language;
  const { data: services, loading, error, refetch } = useAdaptationServices();
  const [orderTarget, setOrderTarget] = useState<AdaptationServiceRow | null>(null);

  const hasSubsidyService = services.some((s) => s.subsidy_eligible);

  const orderTitle = orderTarget ? localized(orderTarget.title, lang, '') : '';
  const orderMessage = orderTarget
    ? t('adaptation.order_prefill', 'Quyidagi xizmatga buyurtma bermoqchiman: {{title}}', {
        title: orderTitle,
      })
    : '';

  return (
    <div>
      <button className="hs-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back', 'Orqaga')}
      </button>
      <h1 className="hs-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🔧 {t('adaptation.heading', 'Uy adaptatsiya xizmatlari')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        {t('adaptation.subtitle', 'Uyingizni qulayroq va xavfsizroq qilish uchun professional xizmatlar')}
      </p>

      {/* Loading */}
      {loading ? (
        <div className="hs-grid" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={`sk-${i}`} />
          ))}
        </div>
      ) : null}

      {/* Error */}
      {!loading && error ? (
        <div className="hs-state hs-state-error" role="alert">
          <AlertCircle size={28} aria-hidden="true" />
          <p>{t('errors.services_load', 'Xizmatlarni yuklab boʻlmadi')}</p>
          <button className="hs-btn hs-btn-outline" onClick={() => void refetch()}>
            {t('actions.retry', 'Qayta urinish')}
          </button>
        </div>
      ) : null}

      {/* Empty */}
      {!loading && !error && services.length === 0 ? (
        <div className="hs-state" role="status">
          <Wrench size={28} aria-hidden="true" />
          <p>{t('adaptation.empty', 'Hozircha xizmatlar mavjud emas')}</p>
        </div>
      ) : null}

      {/* Results */}
      {!loading && !error && services.length > 0 ? (
        <div className="hs-grid">
          {services.map((s) => {
            const title = localized(s.title, lang, t('adaptation.untitled', 'Xizmat'));
            const desc = localized(s.description, lang, '');
            const price = formatUzs(s.price_from);
            const rating = ratingValue(s.rating);

            return (
              <article key={s.id} className="hs-card hs-card--static" aria-label={title}>
                <div className="hs-card-banner" style={{ background: 'var(--hs-gradient)' }} aria-hidden="true">
                  {serviceEmoji(s.service_type)}
                </div>
                <div className="hs-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div className="hs-card-title">{title}</div>
                    {rating !== null ? (
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap' }}>
                        <Star size={13} fill="#f59e0b" aria-hidden="true" /> {rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  {desc ? <p className="hs-card-desc">{desc}</p> : null}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {s.duration_days ? (
                      <span className="hs-badge hs-badge-green">
                        ⏱️ {t('adaptation.days', '{{days}} kun', { days: s.duration_days })}
                      </span>
                    ) : null}
                    {s.warranty_months ? (
                      <span className="hs-badge hs-badge-amber">
                        ✓ {t('adaptation.warranty', '{{n}} oy kafolat', { n: s.warranty_months })}
                      </span>
                    ) : null}
                    {s.subsidy_eligible ? (
                      <span className="hs-badge hs-badge-blue">
                        💡 {t('adaptation.subsidy_badge', 'Subsidiya')}
                      </span>
                    ) : null}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      paddingTop: '0.5rem',
                      borderTop: '1px solid #f3f4f6',
                    }}
                  >
                    {price ? (
                      <span style={{ fontWeight: 800, color: '#047857' }}>
                        {price}{' '}
                        <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>
                          {t('adaptation.from', "so'mdan")}
                        </span>
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {t('listings.price_unknown', 'Narx kelishiladi')}
                      </span>
                    )}
                    <button
                      className="hs-btn hs-btn-primary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                      onClick={() => setOrderTarget(s)}
                    >
                      <Phone size={12} aria-hidden="true" /> {t('actions.order', 'Buyurtma')}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Subsidy info — real Uzbekistan policy, shown when any service is subsidy-eligible */}
      {!loading && hasSubsidyService ? (
        <div className="hs-subsidy">
          <h3 className="hs-subsidy-title">
            💡 {t('adaptation.subsidy.title', 'Davlat subsidiyasi')}
          </h3>
          <p className="hs-subsidy-text">
            {t(
              'adaptation.subsidy.body',
              "Nogiron shaxslar uchun uy adaptatsiyasi xarajatlarining 50% gacha davlat tomonidan qoplanishi mumkin. Buning uchun MTSS (Mehnat va ijtimoiy ta'minot vazirligi) orqali ariza topshiring.",
            )}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
            {[
              t('adaptation.subsidy.doc_mtss', 'MTSS arizasi'),
              t('adaptation.subsidy.doc_vtek', 'VTEK xulosasi'),
              t('adaptation.subsidy.doc_housing', 'Uy-joy hujjatlari'),
            ].map((d) => (
              <span key={d} className="hs-subsidy-doc">
                <CheckCircle size={12} style={{ color: '#10b981' }} aria-hidden="true" /> {d}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <InquiryDialog
        isOpen={orderTarget !== null}
        onClose={() => setOrderTarget(null)}
        targetTitle={orderTitle}
        serviceId={orderTarget?.id}
        contactPhone={orderTarget?.provider_phone ?? null}
        defaultMessage={orderMessage}
      />
    </div>
  );
}
