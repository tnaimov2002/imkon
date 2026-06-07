/**
 * TravelGuides — Accessible travel guides from real data.
 *
 * Guides come from tour_travel_guides (localized jsonb). The PDF action is
 * honest: when download_url is present we render a real download link; when it is
 * NULL (the current seeded state for every guide) we show an aria-disabled
 * "PDF being prepared" note instead of a dead button — no fabricated files.
 */
import { ArrowLeft, Download, FileText, MapPin, Hourglass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTravelGuides } from './useTourismData';
import { localized } from './localized';
import { TourismGridSkeleton, TourismErrorState, TourismEmptyState } from './TourismStates';

interface Props {
  onBack: () => void;
}

const GUIDE_GRADIENTS = [
  'linear-gradient(135deg, #b45309, #f59e0b)',
  'linear-gradient(135deg, #0369a1, #0ea5e9)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #7c3aed, #a78bfa)',
  'linear-gradient(135deg, #dc2626, #f97316)',
];

export function TravelGuides({ onBack }: Props) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;
  const { data: guides, loading, error, refetch } = useTravelGuides();

  return (
    <div>
      <button className="tr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="tr-section-title tr-page-title">
        <span aria-hidden="true">📖</span> {t('guides.title', "Sayohat qo'llanmalari")}
      </h1>
      <p className="tr-page-sub">
        {t('guides.subtitle', "Moslashtirilgan sayohat bo'yicha batafsil qo'llanmalar")}
      </p>

      {loading ? (
        <TourismGridSkeleton count={3} />
      ) : error ? (
        <TourismErrorState message={error} onRetry={refetch} />
      ) : guides.length === 0 ? (
        <TourismEmptyState
          emoji="📖"
          title={t('guides.empty_title', 'Hozircha qoʻllanmalar yoʻq')}
        />
      ) : (
        <div className="tr-grid">
          {guides.map((g, idx) => {
            const title = localized(g.title, lang);
            const desc = localized(g.description, lang);
            const gradient = GUIDE_GRADIENTS[idx % GUIDE_GRADIENTS.length];
            const hasFile = Boolean(g.download_url);
            const topics = g.topics ?? [];

            return (
              <div key={g.id} className="tr-card" role="article" aria-label={title}>
                <div className="tr-card-banner" style={{ background: gradient }} aria-hidden="true">
                  <FileText size={40} color="white" />
                </div>
                <div className="tr-card-body">
                  <div className="tr-card-title">{title}</div>
                  <div className="tr-card-sub">
                    {g.location && (
                      <>
                        <MapPin size={11} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                        {g.location}
                      </>
                    )}
                    {g.page_count ? (
                      <>
                        {g.location ? ' · ' : ''}
                        {t('guides.pages', '{{count}} sahifa', { count: g.page_count })}
                      </>
                    ) : null}
                  </div>
                  {desc && <p className="tr-card-desc">{desc}</p>}
                  {topics.length > 0 && (
                    <div className="tr-card-meta" style={{ marginBottom: '0.75rem' }}>
                      {topics.map((code) => (
                        <span key={code} className="tr-badge tr-badge-sky">
                          {t(`topic.${code}`, code)}
                        </span>
                      ))}
                    </div>
                  )}

                  {hasFile ? (
                    <a
                      className="tr-btn tr-btn-primary tr-btn-block"
                      href={g.download_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                    >
                      <Download size={14} aria-hidden="true" /> {t('guides.download', 'Yuklab olish (PDF)')}
                    </a>
                  ) : (
                    <div
                      className="tr-pending"
                      role="note"
                      aria-disabled="true"
                    >
                      <Hourglass size={14} aria-hidden="true" />{' '}
                      <span>{t('guides.pdf_pending', 'PDF tayyorlanmoqda — tez orada mavjud boʻladi')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
