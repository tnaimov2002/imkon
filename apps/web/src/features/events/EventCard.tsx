/**
 * EventCard — keyboard-accessible event row used by Landing and Calendar.
 *
 * Rendered as a real <button> so it is focusable, Enter/Space-activatable, and
 * announced as an interactive control. Date/format/accessibility metadata is
 * derived from the real event row — nothing is fabricated.
 */
import { MapPin, Clock, Wifi } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { EventRow } from './eventsApi';
import { CATEGORY_EMOJI, A11Y_EMOJI, FORMAT_EMOJI, deriveFormat } from './eventLabels';
import { dateBlock, formatTimeRange, intlLocale } from './eventFormat';

interface Props {
  event: EventRow;
  onOpen: (id: string) => void;
  /** Whether the current user already holds a ticket for this event. */
  isRegistered?: boolean;
}

export function EventCard({ event, onOpen, isRegistered = false }: Props) {
  const { t, i18n } = useTranslation('events');
  const locale = intlLocale(i18n.language);

  const { day, month } = dateBlock(event.start_time, locale);
  const time = formatTimeRange(event.start_time, event.end_time, locale);
  const format = deriveFormat(event.is_online, event.city, event.location);
  const a11yCodes = (event.accessibility_features ?? []).filter(Boolean);
  const place = event.is_online && format === 'online'
    ? t('online', 'Onlayn')
    : event.location || event.city || t('location_tbd', 'Joyi aniqlanmoqda');

  return (
    <button
      type="button"
      className="evt-card evt-card-row"
      onClick={() => onOpen(event.id)}
      aria-label={t('card.open_aria', '{{title}} — batafsil', { title: event.title })}
    >
      <span className="evt-card-date" aria-hidden="true">
        <span className="evt-card-day">{day}</span>
        <span className="evt-card-month">{month}</span>
      </span>

      <span className="evt-card-body">
        <span className="evt-card-title">
          <span aria-hidden="true">{CATEGORY_EMOJI[event.category ?? ''] ?? '📅'}</span>{' '}
          {event.title}
        </span>

        <span className="evt-card-meta">
          {format === 'online' ? (
            <Wifi size={12} aria-hidden="true" className="evt-icon" />
          ) : (
            <MapPin size={12} aria-hidden="true" className="evt-icon" />
          )}{' '}
          {place}
          {time && (
            <>
              {' · '}
              <Clock size={12} aria-hidden="true" className="evt-icon" /> {time}
            </>
          )}
        </span>

        <span className="evt-card-tags">
          <span className={`evt-tag evt-tag-${format}`}>
            <span aria-hidden="true">{FORMAT_EMOJI[format]}</span> {t(`format.${format}`, format)}
          </span>
          {event.category && (
            <span className="evt-tag evt-tag-cat">{t(`category.${event.category}`, event.category)}</span>
          )}
          {isRegistered && (
            <span className="evt-tag evt-tag-registered">✓ {t('registered_short', 'Roʻyxatda')}</span>
          )}
        </span>

        {a11yCodes.length > 0 && (
          <span className="evt-a11y-badges" role="list" aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}>
            {a11yCodes.map((code) => {
              const label = t(`a11y.${code}`, code);
              return (
                <span key={code} className="evt-a11y-badge" role="listitem" title={label}>
                  <span aria-hidden="true">{A11Y_EMOJI[code] ?? '•'}</span>
                  <span className="evt-sr-only">{label}</span>
                </span>
              );
            })}
          </span>
        )}
      </span>
    </button>
  );
}
