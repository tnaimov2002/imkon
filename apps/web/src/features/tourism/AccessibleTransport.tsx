/**
 * AccessibleTransport — Accessible transport options from real data.
 *
 * Rows come from tour_transport (localized jsonb). Type/route/price and the
 * accessibility chips are read from the DB; the "available" badge only shows
 * when the row is genuinely marked available. Every emoji has a text label.
 */
import { ArrowLeft, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTransport } from './useTourismData';
import { localized } from './localized';
import { TRANSPORT_EMOJI, a11yEmoji, formatUzs } from './tourismLabels';
import { TourismListSkeleton, TourismErrorState, TourismEmptyState } from './TourismStates';

interface Props {
  onBack: () => void;
}

export function AccessibleTransport({ onBack }: Props) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;
  const { data: transport, loading, error, refetch } = useTransport();

  return (
    <div>
      <button className="tr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="tr-section-title tr-page-title">
        <span aria-hidden="true">🚌</span> {t('transport.title', 'Moslashtirilgan transport')}
      </h1>
      <p className="tr-page-sub">
        {t('transport.subtitle', "O'zbekiston bo'ylab moslashtirilgan transport vositalari")}
      </p>

      {loading ? (
        <TourismListSkeleton count={4} />
      ) : error ? (
        <TourismErrorState message={error} onRetry={refetch} />
      ) : transport.length === 0 ? (
        <TourismEmptyState
          emoji="🚌"
          title={t('transport.empty_title', 'Hozircha transport maʼlumoti yoʻq')}
        />
      ) : (
        transport.map((tr) => {
          const name = localized(tr.name, lang);
          const desc = localized(tr.description, lang);
          const typeLabel = tr.transport_type
            ? t(`transport_type.${tr.transport_type}`, tr.transport_type)
            : null;
          const emoji = (tr.transport_type && TRANSPORT_EMOJI[tr.transport_type]) || '🚐';
          const price = formatUzs(tr.price_uzs);
          const features = tr.accessibility_features ?? [];

          return (
            <div key={tr.id} className="tr-transport-row" role="article" aria-label={name}>
              <div className="tr-transport-icon" aria-hidden="true">
                {emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div className="tr-transport-head">
                  <span className="tr-transport-name">{name}</span>
                  {typeLabel && <span className="tr-badge tr-badge-sky">{typeLabel}</span>}
                  {tr.available && (
                    <span className="tr-badge tr-badge-green">
                      <Check size={11} aria-hidden="true" /> {t('transport.available', 'Mavjud')}
                    </span>
                  )}
                </div>
                {tr.route && (
                  <div className="tr-transport-meta">
                    {t('transport.route', 'Yoʻnalish')}: {tr.route}
                    {price && (
                      <>
                        {' · '}
                        {price} {t('soum', "so'm")}
                      </>
                    )}
                  </div>
                )}
                {desc && <p className="tr-transport-desc">{desc}</p>}
                {features.length > 0 && (
                  <ul
                    className="tr-a11y-badges"
                    aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}
                  >
                    {features.map((code) => {
                      const lbl = t(`a11y.${code}`, code);
                      return (
                        <li key={code} className="tr-a11y-badge" title={lbl}>
                          <span aria-hidden="true">{a11yEmoji(code)}</span>
                          <span className="tr-sr-only">{lbl}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
