/**
 * MyEvents — the current user's real event registrations.
 *
 * Reads event_registrations joined with their event row (user-scoped RLS) and
 * splits into upcoming vs. past by the real start_time. Each row shows the
 * DERIVED ticket reference (EVT-XXXXXXXX from the registration id) — no
 * fabricated codes, ratings, or attendance. Honest loading/error/empty/signed-out
 * states. Rows are keyboard-accessible buttons that open the real event by id.
 */
import { useMemo } from 'react';
import { ArrowLeft, Ticket, CalendarDays, MapPin, Wifi } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMyRegisteredEvents } from './useEventsData';
import { EventsListSkeleton, EventsErrorState, EventsEmptyState } from './EventStates';
import { deriveFormat, CATEGORY_EMOJI } from './eventLabels';
import { formatDate, formatTimeRange, intlLocale, isPast } from './eventFormat';
import type { MyRegistration } from './eventsApi';

interface Props {
  onBack: () => void;
  onOpenEvent: (id: string) => void;
}

export function MyEvents({ onBack, onOpenEvent }: Props) {
  const { t, i18n } = useTranslation('events');
  const locale = intlLocale(i18n.language);
  const { data, loading, error, refetch, isSignedIn } = useMyRegisteredEvents();

  const { upcoming, past } = useMemo(() => {
    const withEvent = data.filter((r): r is MyRegistration & { event: NonNullable<MyRegistration['event']> } =>
      Boolean(r.event),
    );
    return {
      upcoming: withEvent.filter((r) => !isPast(r.event.start_time)),
      past: withEvent.filter((r) => isPast(r.event.start_time)),
    };
  }, [data]);

  return (
    <div>
      <button className="evt-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="evt-section-title evt-page-title">
        <span aria-hidden="true">🎫</span> {t('my.title', 'Mening tadbirlarim')}
      </h1>

      {!isSignedIn ? (
        <EventsEmptyState
          emoji="🔐"
          title={t('my.sign_in_title', 'Tizimga kiring')}
          description={t('my.sign_in_desc', 'Roʻyxatdan oʻtgan tadbirlaringizni koʻrish uchun tizimga kiring.')}
        />
      ) : loading ? (
        <EventsListSkeleton count={3} />
      ) : error ? (
        <EventsErrorState message={error} onRetry={refetch} />
      ) : upcoming.length === 0 && past.length === 0 ? (
        <EventsEmptyState
          emoji="🎟️"
          title={t('my.empty_title', 'Hozircha roʻyxatdan oʻtgan tadbiringiz yoʻq')}
          description={t('my.empty_desc', 'Tadbirga roʻyxatdan oʻtganingizda chiptangiz shu yerda koʻrinadi.')}
        />
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="evt-my-group" aria-labelledby="evt-my-upcoming">
              <h2 id="evt-my-upcoming" className="evt-my-group-title">
                <span aria-hidden="true">📅</span> {t('my.upcoming', 'Kelgusi tadbirlar')}
              </h2>
              <ul className="evt-my-list">
                {upcoming.map((r) => (
                  <MyEventRow key={r.id} reg={r} locale={locale} onOpen={onOpenEvent} t={t} />
                ))}
              </ul>
            </section>
          )}

          {past.length > 0 && (
            <section className="evt-my-group" aria-labelledby="evt-my-past">
              <h2 id="evt-my-past" className="evt-my-group-title evt-muted">
                <span aria-hidden="true">📂</span> {t('my.past', 'Oʻtgan tadbirlar')}
              </h2>
              <ul className="evt-my-list">
                {past.map((r) => (
                  <MyEventRow key={r.id} reg={r} locale={locale} onOpen={onOpenEvent} past t={t} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

interface RowProps {
  reg: MyRegistration & { event: NonNullable<MyRegistration['event']> };
  locale: string;
  onOpen: (id: string) => void;
  past?: boolean;
  t: ReturnType<typeof useTranslation>['t'];
}

function MyEventRow({ reg, locale, onOpen, past = false, t }: RowProps) {
  const { event, ticketRef } = reg;
  const format = deriveFormat(event.is_online, event.city, event.location);
  const time = formatTimeRange(event.start_time, event.end_time, locale);
  const place =
    event.is_online && format === 'online'
      ? t('online', 'Onlayn')
      : event.location || event.city || t('location_tbd', 'Joyi aniqlanmoqda');

  return (
    <li>
      <button
        type="button"
        className={`evt-my-row${past ? ' evt-my-row-past' : ''}`}
        onClick={() => onOpen(event.id)}
        aria-label={t('card.open_aria', '{{title}} — batafsil', { title: event.title })}
      >
        <span className="evt-my-row-body">
          <span className="evt-my-row-title">
            <span aria-hidden="true">{CATEGORY_EMOJI[event.category ?? ''] ?? '📅'}</span>{' '}
            {event.title}
          </span>
          <span className="evt-my-row-meta">
            <CalendarDays size={12} aria-hidden="true" className="evt-icon" />{' '}
            {formatDate(event.start_time, locale)}
            {time && <> · {time}</>}
          </span>
          <span className="evt-my-row-meta">
            {format === 'online' ? (
              <Wifi size={12} aria-hidden="true" className="evt-icon" />
            ) : (
              <MapPin size={12} aria-hidden="true" className="evt-icon" />
            )}{' '}
            {place}
          </span>
        </span>
        <span className="evt-my-row-ticket">
          <Ticket size={12} aria-hidden="true" />
          <span className="evt-sr-only">{t('detail.ticket_label', 'Chipta')}: </span>
          <span className="evt-my-ticket-ref">{ticketRef}</span>
        </span>
      </button>
    </li>
  );
}
