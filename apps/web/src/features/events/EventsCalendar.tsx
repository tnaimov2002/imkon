/**
 * EventsCalendar — real events grouped by month with working filters.
 *
 * Filters (format, category, city, accessible) are derived from the real data
 * set and applied client-side over the public events list. Each card opens the
 * real event by id and is keyboard-accessible. Honest loading/error/empty.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useEvents, useEventRegistration } from './useEventsData';
import { EventCard } from './EventCard';
import { EventsListSkeleton, EventsErrorState, EventsEmptyState } from './EventStates';
import { monthGroup, intlLocale } from './eventFormat';
import { deriveFormat, type DerivedFormat } from './eventLabels';
import type { EventRow } from './eventsApi';

interface Props {
  onBack: () => void;
  onOpenEvent: (id: string) => void;
}

const ALL = 'all';
type FormatFilter = typeof ALL | DerivedFormat;

export function EventsCalendar({ onBack, onOpenEvent }: Props) {
  const { t, i18n } = useTranslation('events');
  const locale = intlLocale(i18n.language);
  const { data: events, loading, error, refetch } = useEvents();
  const registration = useEventRegistration();

  const [formatFilter, setFormatFilter] = useState<FormatFilter>(ALL);
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL);
  const [cityFilter, setCityFilter] = useState<string>(ALL);
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  // Derive filter option lists from the real data.
  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category).filter(Boolean) as string[])).sort(),
    [events],
  );
  const cities = useMemo(
    () =>
      Array.from(
        new Set(events.map((e) => e.city).filter((c): c is string => Boolean(c))),
      ).sort(),
    [events],
  );

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (accessibleOnly && !e.is_accessible) return false;
      if (categoryFilter !== ALL && e.category !== categoryFilter) return false;
      if (cityFilter !== ALL && e.city !== cityFilter) return false;
      if (formatFilter !== ALL) {
        const fmt = deriveFormat(e.is_online, e.city, e.location);
        if (fmt !== formatFilter) return false;
      }
      return true;
    });
  }, [events, accessibleOnly, categoryFilter, cityFilter, formatFilter]);

  // Group by month for display, preserving ascending start_time order.
  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; items: EventRow[] }>();
    for (const e of filtered) {
      const { key, label } = monthGroup(e.start_time, locale);
      const bucket = map.get(key);
      if (bucket) bucket.items.push(e);
      else map.set(key, { label, items: [e] });
    }
    return Array.from(map.values());
  }, [filtered, locale]);

  const FORMAT_OPTIONS: FormatFilter[] = [ALL, 'online', 'in_person', 'hybrid'];

  return (
    <div>
      <button className="evt-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="evt-section-title evt-page-title">
        <span aria-hidden="true">📅</span> {t('calendar.title', 'Tadbirlar kalendari')}
      </h1>

      {/* Filters */}
      {!loading && !error && events.length > 0 && (
        <div className="evt-filters">
          <div
            className="evt-filter-row"
            role="group"
            aria-label={t('calendar.filter_format', 'Format boʻyicha filtrlash')}
          >
            {FORMAT_OPTIONS.map((f) => (
              <button
                key={f}
                className={`evt-chip ${formatFilter === f ? 'active' : ''}`}
                aria-pressed={formatFilter === f}
                onClick={() => setFormatFilter(f)}
              >
                {f === ALL ? t('filter.all', 'Barchasi') : t(`format.${f}`, f)}
              </button>
            ))}
          </div>

          <div className="evt-filter-selects">
            <label className="evt-field">
              <span className="evt-field-label">{t('calendar.filter_category', 'Kategoriya')}</span>
              <select
                className="evt-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value={ALL}>{t('filter.all_categories', 'Barcha kategoriyalar')}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {t(`category.${c}`, c)}
                  </option>
                ))}
              </select>
            </label>

            <label className="evt-field">
              <span className="evt-field-label">{t('calendar.filter_city', 'Shahar')}</span>
              <select
                className="evt-select"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <option value={ALL}>{t('filter.all_cities', 'Barcha shaharlar')}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="evt-checkbox">
              <input
                type="checkbox"
                checked={accessibleOnly}
                onChange={(e) => setAccessibleOnly(e.target.checked)}
              />
              <span>{t('calendar.filter_accessible', 'Faqat moslashtirilgan')}</span>
            </label>
          </div>
        </div>
      )}

      {/* States */}
      {loading ? (
        <EventsListSkeleton count={5} />
      ) : error ? (
        <EventsErrorState message={error} onRetry={refetch} />
      ) : grouped.length === 0 ? (
        <EventsEmptyState
          emoji="🔎"
          title={t('calendar.empty_title', 'Tadbir topilmadi')}
          description={t('calendar.empty_desc', 'Tanlangan filtrlar boʻyicha tadbir yoʻq.')}
        />
      ) : (
        grouped.map((group) => (
          <section key={group.label} className="evt-month-group" aria-label={group.label}>
            <h2 className="evt-month-title">
              <span aria-hidden="true">📆</span> {group.label}
            </h2>
            <div className="evt-list">
              {group.items.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  onOpen={onOpenEvent}
                  isRegistered={registration.ticketByEvent.has(e.id)}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
