/**
 * AccessibleEvents — Cultural events calendar with real accessibility info.
 *
 * Events come from cul_events (localized jsonb). Registration is a real toggle
 * against cul_event_registrations: registering is one click; cancelling a
 * registration requires a confirm Dialog (destructive). Accessibility badges
 * are derived from the real boolean columns, not hardcoded.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Clock, Check, CalendarPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, useDialog } from '@/components/ui';
import { useCultureEvents, useEventRegistration } from './useCultureData';
import { localized } from './localized';
import { EVENT_TYPES, EVENT_A11Y_FLAGS, A11Y_EMOJI } from './cultureLabels';
import type { EventRow } from './cultureApi';
import { CultureListSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

const ALL = 'all';

function formatTimeRange(start: string | null, end: string | null, locale: string): string {
  if (!start) return '';
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return '';
  const fmt = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
  const startStr = fmt.format(s);
  if (!end) return startStr;
  const e = new Date(end);
  if (Number.isNaN(e.getTime())) return startStr;
  return `${startStr} – ${fmt.format(e)}`;
}

function formatDateBlock(start: string | null, locale: string): { day: string; month: string } {
  if (!start) return { day: '—', month: '' };
  const d = new Date(start);
  if (Number.isNaN(d.getTime())) return { day: '—', month: '' };
  return {
    day: String(d.getDate()),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }).format(d),
  };
}

export function AccessibleEvents({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;
  const locale = lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ';

  const { data: events, loading, error, refetch } = useCultureEvents();
  const registration = useEventRegistration();

  const [filter, setFilter] = useState<string>(ALL);
  const cancelDialog = useDialog();
  const [pendingCancel, setPendingCancel] = useState<EventRow | null>(null);

  const availableTypes = useMemo(() => {
    const present = new Set(events.map((e) => e.event_type).filter(Boolean) as string[]);
    return EVENT_TYPES.filter((tp) => present.has(tp));
  }, [events]);

  const filtered = useMemo(
    () => (filter === ALL ? events : events.filter((e) => e.event_type === filter)),
    [events, filter],
  );

  const openCancelConfirm = (event: EventRow) => {
    setPendingCancel(event);
    cancelDialog.open();
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    await registration.cancel(pendingCancel.id);
    cancelDialog.close();
    setPendingCancel(null);
  };

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🎭</span> {t('events.title', "Moslashtirilgan madaniy tadbirlar")}
      </h1>
      <p className="cu-page-sub">
        {t(
          'events.subtitle',
          "Barcha tadbirlar maxsus imkoniyatlar to'g'risidagi ma'lumot bilan ta'minlangan",
        )}
      </p>

      {/* Filters */}
      {!loading && !error && events.length > 0 && (
        <div
          className="cu-filters"
          role="group"
          aria-label={t('events.filter_label', 'Tadbir turi boʻyicha filtrlash')}
          style={{ marginBottom: '1.5rem' }}
        >
          <button
            className={`cu-filter-chip ${filter === ALL ? 'active' : ''}`}
            aria-pressed={filter === ALL}
            onClick={() => setFilter(ALL)}
          >
            {t('filter.all', 'Barchasi')}
          </button>
          {availableTypes.map((tp) => (
            <button
              key={tp}
              className={`cu-filter-chip ${filter === tp ? 'active' : ''}`}
              aria-pressed={filter === tp}
              onClick={() => setFilter(tp)}
            >
              {t(`event_type.${tp}`, tp)}
            </button>
          ))}
        </div>
      )}

      {/* Live region for registration changes */}
      <div className="cu-sr-only" aria-live="polite">
        {registration.busyId ? t('events.updating', 'Yangilanmoqda') : ''}
      </div>

      {/* States */}
      {loading ? (
        <CultureListSkeleton count={4} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <CultureEmptyState
          emoji="🎭"
          title={t('events.empty_title', 'Hozircha tadbirlar yoʻq')}
          description={t('events.empty_filter', 'Tanlangan tur boʻyicha tadbir topilmadi.')}
        />
      ) : (
        filtered.map((e) => {
          const isRegistered = registration.registeredIds.has(e.id);
          const isBusy = registration.busyId === e.id;
          const { day, month } = formatDateBlock(e.start_at, locale);
          const time = formatTimeRange(e.start_at, e.end_at, locale);
          const a11yBadges = EVENT_A11Y_FLAGS.filter((f) => e[f.field]);

          return (
            <div key={e.id} className="cu-event-card cu-event-card-lg">
              <div className="cu-event-date" aria-hidden="true">
                <span className="day">{day}</span>
                <span className="month">{month}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div className="cu-event-head">
                  <div className="cu-event-title">{localized(e.name, lang)}</div>
                  {e.event_type && (
                    <span className="cu-badge cu-badge-violet">
                      {t(`event_type.${e.event_type}`, e.event_type)}
                    </span>
                  )}
                  {e.is_free ? (
                    <span className="cu-badge cu-badge-emerald">{t('free', 'Bepul')}</span>
                  ) : e.ticket_price_uzs ? (
                    <span className="cu-badge cu-badge-amber">
                      {new Intl.NumberFormat('uz-UZ').format(e.ticket_price_uzs)}{' '}
                      {t('soum', "so'm")}
                    </span>
                  ) : null}
                </div>
                <div className="cu-event-loc">
                  <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                  {e.venue_name || e.location || t('events.location_tbd', 'Joʻyi aniqlanmoqda')}
                  {time && (
                    <>
                      {' · '}
                      <Clock size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> {time}
                    </>
                  )}
                </div>
                {localized(e.description, lang) && (
                  <p className="cu-event-desc">{localized(e.description, lang)}</p>
                )}

                {a11yBadges.length > 0 && (
                  <ul className="cu-a11y-badges" aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}>
                    {a11yBadges.map((f) => {
                      const label = t(`a11y.${f.code}`, f.code);
                      return (
                        <li key={f.code} className="cu-a11y-badge" title={label}>
                          <span aria-hidden="true">{A11Y_EMOJI[f.code] ?? '•'}</span>
                          <span className="cu-sr-only">{label}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="cu-event-actions">
                  {isRegistered ? (
                    <button
                      className="cu-btn cu-btn-outline cu-btn-sm"
                      onClick={() => openCancelConfirm(e)}
                      disabled={isBusy}
                      aria-pressed={true}
                    >
                      <Check size={14} aria-hidden="true" />{' '}
                      {isBusy
                        ? t('state.saving', 'Saqlanmoqda…')
                        : t('events.registered', 'Roʻyxatdan oʻtilgan')}
                    </button>
                  ) : (
                    <button
                      className="cu-btn cu-btn-primary cu-btn-sm"
                      onClick={() => registration.register(e.id)}
                      disabled={isBusy}
                      aria-pressed={false}
                    >
                      <CalendarPlus size={14} aria-hidden="true" />{' '}
                      {isBusy
                        ? t('state.saving', 'Saqlanmoqda…')
                        : t('events.register', 'Roʻyxatdan oʻtish')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Cancel-registration confirm */}
      <Dialog
        isOpen={cancelDialog.isOpen}
        onClose={cancelDialog.close}
        title={t('events.cancel_title', 'Roʻyxatdan oʻtishni bekor qilasizmi?')}
        {...(pendingCancel
          ? {
              description: t('events.cancel_desc', 'Tadbir: {{name}}', {
                name: localized(pendingCancel.name, lang),
              }),
            }
          : {})}
        size="sm"
      >
        <div className="cu-dialog-actions">
          <button className="cu-btn cu-btn-outline" onClick={cancelDialog.close}>
            {t('keep', 'Yoʻq, qoldirish')}
          </button>
          <button
            className="cu-btn cu-btn-danger"
            onClick={confirmCancel}
            disabled={registration.busyId === pendingCancel?.id}
          >
            {t('events.cancel_confirm', 'Ha, bekor qilish')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
