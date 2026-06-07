/**
 * EventsLanding — entry surface for the Events feature.
 *
 * Hero, honest live stats (counts derived from the real events list, never
 * fabricated), and a list of upcoming events from public.events. Each card is
 * keyboard-accessible and opens the real event by id. Loading/error/empty
 * states are explicit.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Sparkles, Ticket } from 'lucide-react';
import { useEvents, useEventRegistration } from './useEventsData';
import { EventCard } from './EventCard';
import { EventsListSkeleton, EventsErrorState, EventsEmptyState } from './EventStates';
import { isPast } from './eventFormat';

interface Props {
  onGoCalendar: () => void;
  onGoCreate: () => void;
  onGoMyEvents: () => void;
  onOpenEvent: (id: string) => void;
}

export function EventsLanding({ onGoCalendar, onGoCreate, onGoMyEvents, onOpenEvent }: Props) {
  const { t } = useTranslation('events');
  const { data: events, loading, error, refetch } = useEvents();
  const registration = useEventRegistration();

  const upcoming = useMemo(() => events.filter((e) => !isPast(e.start_time)), [events]);

  const stats = useMemo(() => {
    const cities = new Set(
      events.map((e) => e.city).filter((c): c is string => Boolean(c && c.toLowerCase() !== 'online')),
    );
    const online = events.filter((e) => e.is_online).length;
    const accessible = events.filter((e) => e.is_accessible).length;
    return {
      total: events.length,
      cities: cities.size,
      online,
      accessible,
    };
  }, [events]);

  return (
    <div>
      <header className="evt-hero">
        <span className="evt-hero-badge">
          <Calendar size={14} aria-hidden="true" /> {t('hero.badge', 'IMKON Tadbirlar')}
        </span>
        <h1 className="evt-hero-title">{t('hero.title', 'Jamoaga qoʻshiling')}</h1>
        <p className="evt-hero-sub">
          {t(
            'hero.subtitle',
            'Onlayn va shaxsan tadbirlar — uchrashuv, vebinar, master-klass, networking. Barchasi maxsus imkoniyatlar bilan.',
          )}
        </p>
        <div className="evt-hero-actions">
          <button className="evt-btn evt-btn-onhero" onClick={onGoCalendar}>
            <Calendar size={16} aria-hidden="true" /> {t('actions.calendar', 'Kalendar')}
          </button>
          <button className="evt-btn evt-btn-onhero-ghost" onClick={onGoCreate}>
            <Sparkles size={16} aria-hidden="true" /> {t('actions.create', 'Tadbir taklif qilish')}
          </button>
        </div>
      </header>

      {/* Honest live stats — derived from real data, hidden until loaded */}
      {!loading && !error && events.length > 0 && (
        <dl className="evt-stats" aria-label={t('stats.label', 'Tadbirlar statistikasi')}>
          <div className="evt-stat">
            <dt className="evt-stat-num">{stats.total}</dt>
            <dd className="evt-stat-label">{t('stats.total', 'Tadbirlar')}</dd>
          </div>
          <div className="evt-stat">
            <dt className="evt-stat-num">{stats.cities}</dt>
            <dd className="evt-stat-label">{t('stats.cities', 'Shaharlar')}</dd>
          </div>
          <div className="evt-stat">
            <dt className="evt-stat-num">{stats.online}</dt>
            <dd className="evt-stat-label">{t('stats.online', 'Onlayn')}</dd>
          </div>
          <div className="evt-stat">
            <dt className="evt-stat-num">{stats.accessible}</dt>
            <dd className="evt-stat-label">{t('stats.accessible', 'Moslashtirilgan')}</dd>
          </div>
        </dl>
      )}

      <section className="evt-section" aria-labelledby="evt-upcoming-heading">
        <h2 id="evt-upcoming-heading" className="evt-section-title">
          <span aria-hidden="true">🔥</span> {t('upcoming.title', 'Yaqinlashayotgan tadbirlar')}
        </h2>

        {loading ? (
          <EventsListSkeleton count={4} />
        ) : error ? (
          <EventsErrorState message={error} onRetry={refetch} />
        ) : upcoming.length === 0 ? (
          <EventsEmptyState
            emoji="📅"
            title={t('upcoming.empty_title', 'Hozircha yaqin tadbirlar yoʻq')}
            description={t('upcoming.empty_desc', 'Yangi tadbirlar qoʻshilganda shu yerda koʻrinadi.')}
          />
        ) : (
          <div className="evt-list">
            {upcoming.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                onOpen={onOpenEvent}
                isRegistered={registration.ticketByEvent.has(e.id)}
              />
            ))}
          </div>
        )}
      </section>

      <nav className="evt-quicklinks" aria-label={t('quicklinks.label', 'Tadbir boʻlimlari')}>
        <button onClick={onGoCalendar} className="evt-btn evt-btn-outline">
          <Calendar size={16} aria-hidden="true" /> {t('quicklinks.calendar', 'Toʻliq kalendar')}
        </button>
        <button onClick={onGoMyEvents} className="evt-btn evt-btn-outline">
          <Ticket size={16} aria-hidden="true" /> {t('quicklinks.my_events', 'Mening tadbirlarim')}
        </button>
        <button onClick={onGoCreate} className="evt-btn evt-btn-outline">
          <Sparkles size={16} aria-hidden="true" /> {t('quicklinks.create', 'Tadbir taklif qilish')}
        </button>
      </nav>
    </div>
  );
}
