/**
 * FamilyCalendar — shared family calendar backed by public.family_events
 * (RLS: user_id = auth.uid()).
 *
 * - Real read/insert/delete via oilaApi (no local mock state).
 * - Month grid + upcoming/selected-day list, both derived from real rows.
 * - Locale-aware month/weekday names via Intl.DateTimeFormat (active i18n lang),
 *   replacing the hardcoded Uzbek MONTHS/DAYS arrays.
 * - Accessible add-event dialog (focus trap, Escape, aria-modal, focus restore).
 * - Honest loading / error / empty states.
 */
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Check,
  Trash2,
  Calendar as CalendarIcon,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { OilaDialog } from './OilaDialog';
import { useFamilyEvents } from './useOilaData';
import { addEvent, removeEvent, type FamilyEventRow } from './oilaApi';

interface FamilyCalendarProps {
  onBack: () => void;
}

function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function eventDateKey(isoStr: string): string {
  return localDateKey(new Date(isoStr));
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

export function FamilyCalendar({ onBack }: FamilyCalendarProps) {
  const { t, i18n } = useTranslation('oila');
  const { user } = useAuth();
  const { data: events, loading, error, refetch } = useFamilyEvents();

  const now = useMemo(() => new Date(), []);
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<FamilyEventRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Add-event form
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Locale used for date formatting. uz-cyrl has no native Intl data; fall back to uz.
  const fmtLocale = useMemo(() => {
    const lang = i18n.language || 'uz';
    return lang === 'uz-cyrl' ? 'uz' : lang;
  }, [i18n.language]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(fmtLocale, { month: 'long', year: 'numeric' }).format(
      new Date(currentYear, currentMonth, 1),
    );
  }, [fmtLocale, currentYear, currentMonth]);

  const weekdayNames = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(fmtLocale, { weekday: 'short' });
    // 2024-01-01 is a Monday → produce Mon..Sun in order.
    return Array.from({ length: 7 }).map((_, i) => fmt.format(new Date(2024, 0, 1 + i)));
  }, [fmtLocale]);

  const prevMonth = useCallback(() => {
    setSelectedDate(null);
    if (currentMonth === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }, [currentMonth]);

  const nextMonth = useCallback(() => {
    setSelectedDate(null);
    if (currentMonth === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }, [currentMonth]);

  const handleAddEvent = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (!newTitle.trim() || !newDate) return;
    const time = newTime || '09:00';
    const startsAt = new Date(`${newDate}T${time}`);
    if (Number.isNaN(startsAt.getTime())) {
      toast.error(t('calendar.invalidDate'));
      return;
    }
    setSaving(true);
    const res = await addEvent({
      user_id: user.id,
      title: newTitle.trim(),
      starts_at: startsAt.toISOString(),
      ...(newLocation.trim() ? { location: newLocation.trim() } : {}),
      ...(newDescription.trim() ? { description: newDescription.trim() } : {}),
    });
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(t('calendar.addError'));
      return;
    }
    toast.success(t('calendar.added'));
    setNewTitle('');
    setNewDate('');
    setNewTime('');
    setNewLocation('');
    setNewDescription('');
    setShowAddEvent(false);
    await refetch();
  }, [user?.id, newTitle, newDate, newTime, newLocation, newDescription, t, refetch]);

  const handleConfirmRemove = useCallback(async () => {
    if (!pendingRemove) return;
    setSaving(true);
    const res = await removeEvent(pendingRemove.id);
    setSaving(false);
    if (!res.data) {
      toast.error(t('calendar.removeError'));
      return;
    }
    toast.success(t('calendar.removed'));
    setPendingRemove(null);
    await refetch();
  }, [pendingRemove, t, refetch]);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const todayStr = localDateKey(now);

  const getEventsForDate = useCallback(
    (dateStr: string) => events.filter((e) => eventDateKey(e.starts_at) === dateStr),
    [events],
  );

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];
  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => eventDateKey(e.starts_at) >= todayStr)
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
        .slice(0, 6),
    [events, todayStr],
  );

  const formatTime = useCallback(
    (iso: string) =>
      new Intl.DateTimeFormat(fmtLocale, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso)),
    [fmtLocale],
  );

  const sidebarTitle = selectedDate
    ? new Intl.DateTimeFormat(fmtLocale, { day: 'numeric', month: 'long' }).format(new Date(`${selectedDate}T00:00`))
    : t('calendar.upcoming');

  const list = selectedDate ? selectedEvents : upcomingEvents;

  return (
    <div className="oila-calendar">
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="oila-section-title">{t('calendar.title')}</h1>
          <p className="oila-section-subtitle">{t('calendar.subtitle')}</p>
        </div>
        <button className="oila-btn oila-btn--primary" onClick={() => setShowAddEvent(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('calendar.addCta')}
        </button>
      </div>

      {error && (
        <div className="oila-state oila-state--error" role="alert">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.loadError')}</p>
          <button className="oila-btn oila-btn--outline" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      <div className="oila-calendar__layout">
        <div className="oila-calendar__grid-wrapper">
          <div className="oila-calendar__nav">
            <button onClick={prevMonth} aria-label={t('calendar.prevMonth')}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <h2 className="oila-calendar__month-label">{monthLabel}</h2>
            <button onClick={nextMonth} aria-label={t('calendar.nextMonth')}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="oila-calendar__day-names">
            {weekdayNames.map((d, i) => (
              <div key={i} className="oila-calendar__day-name">
                {d}
              </div>
            ))}
          </div>

          <div className="oila-calendar__days">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="oila-calendar__day oila-calendar__day--empty" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = getEventsForDate(dateStr);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              return (
                <button
                  key={day}
                  className={`oila-calendar__day ${isToday ? 'oila-calendar__day--today' : ''} ${isSelected ? 'oila-calendar__day--selected' : ''} ${dayEvents.length > 0 ? 'oila-calendar__day--has-events' : ''}`}
                  onClick={() => setSelectedDate(dateStr)}
                  aria-pressed={isSelected}
                  aria-label={t('calendar.dayAria', { day, count: dayEvents.length })}
                >
                  <span className="oila-calendar__day-number">{day}</span>
                  {dayEvents.length > 0 && (
                    <div className="oila-calendar__day-dots" aria-hidden="true">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span key={e.id} className="oila-calendar__dot" style={{ backgroundColor: 'var(--oila-primary)' }} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="oila-calendar__sidebar">
          <h3 className="oila-calendar__sidebar-title">{sidebarTitle}</h3>

          {loading ? (
            <div className="oila-calendar__event-list" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="oila-event-card oila-skeleton" aria-hidden="true">
                  <div className="oila-skeleton__line" />
                  <div className="oila-skeleton__line oila-skeleton__line--short" />
                </div>
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="oila-calendar__empty">
              <CalendarIcon className="h-8 w-8" aria-hidden="true" />
              <p>{selectedDate ? t('calendar.emptyDay') : t('calendar.emptyUpcoming')}</p>
            </div>
          ) : (
            <div className="oila-calendar__event-list">
              {list.map((event) => (
                <div key={event.id} className="oila-event-card" style={{ borderLeftColor: 'var(--oila-primary)' }}>
                  <div className="oila-event-card__top">
                    <h4 className="oila-event-card__title">{event.title}</h4>
                    <button
                      className="oila-member-card__menu"
                      onClick={() => setPendingRemove(event)}
                      aria-label={t('calendar.removeAria', { title: event.title })}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {event.description && <p className="oila-event-card__desc">{event.description}</p>}
                  <div className="oila-event-card__meta">
                    <span>
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatTime(event.starts_at)}
                    </span>
                    {event.location && (
                      <span>
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {event.location}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add event dialog */}
      <OilaDialog
        open={showAddEvent}
        title={t('calendar.addTitle')}
        onClose={() => setShowAddEvent(false)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setShowAddEvent(false)}>
              {t('common.cancel')}
            </button>
            <button
              className="oila-btn oila-btn--primary"
              onClick={() => void handleAddEvent()}
              disabled={!newTitle.trim() || !newDate || saving}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('common.save')}
            </button>
          </>
        }
      >
        <div className="oila-form-group">
          <label htmlFor="oila-event-title">{t('calendar.titleLabel')}</label>
          <input
            id="oila-event-title"
            type="text"
            className="oila-input"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t('calendar.titlePlaceholder')}
          />
        </div>
        <div className="oila-form-row">
          <div className="oila-form-group">
            <label htmlFor="oila-event-date">{t('calendar.dateLabel')}</label>
            <input
              id="oila-event-date"
              type="date"
              className="oila-input"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
          </div>
          <div className="oila-form-group">
            <label htmlFor="oila-event-time">{t('calendar.timeLabel')}</label>
            <input
              id="oila-event-time"
              type="time"
              className="oila-input"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
            />
          </div>
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-event-loc">{t('calendar.locationLabel')}</label>
          <input
            id="oila-event-loc"
            type="text"
            className="oila-input"
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            placeholder={t('calendar.locationPlaceholder')}
          />
        </div>
        <div className="oila-form-group">
          <label htmlFor="oila-event-desc">{t('calendar.descLabel')}</label>
          <input
            id="oila-event-desc"
            type="text"
            className="oila-input"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder={t('calendar.descPlaceholder')}
          />
        </div>
      </OilaDialog>

      {/* Remove confirmation dialog */}
      <OilaDialog
        open={pendingRemove !== null}
        title={t('calendar.removeTitle')}
        onClose={() => setPendingRemove(null)}
        closeLabel={t('common.close')}
        footer={
          <>
            <button className="oila-btn oila-btn--outline" onClick={() => setPendingRemove(null)}>
              {t('common.cancel')}
            </button>
            <button className="oila-btn oila-btn--danger" onClick={() => void handleConfirmRemove()} disabled={saving}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('common.remove')}
            </button>
          </>
        }
      >
        <div className="oila-confirm">
          <CalendarIcon className="h-8 w-8" style={{ color: 'var(--oila-red)' }} aria-hidden="true" />
          <p>{t('calendar.removeConfirm', { title: pendingRemove?.title ?? '' })}</p>
        </div>
      </OilaDialog>
    </div>
  );
}
