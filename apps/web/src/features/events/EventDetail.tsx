/**
 * EventDetail — a single real event by id, with real registration.
 *
 * Reads the event row by id (public). Registration inserts a real
 * event_registrations row and surfaces the DERIVED ticket reference
 * (EVT-XXXXXXXX from the registration id) plus an aria-live success message.
 * Cancelling a registration is destructive → confirm Dialog. Accessibility
 * features come from the real accessibility_features[] column.
 */
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Wifi,
  Clock,
  CalendarDays,
  Users,
  Check,
  CalendarPlus,
  Link as LinkIcon,
  Ticket,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, useDialog } from '@/components/ui';
import { useEvent, useEventRegistration } from './useEventsData';
import { EventsListSkeleton, EventsErrorState, EventsEmptyState } from './EventStates';
import { CATEGORY_EMOJI, A11Y_EMOJI, FORMAT_EMOJI, deriveFormat } from './eventLabels';
import { formatDate, formatTimeRange, intlLocale } from './eventFormat';

interface Props {
  eventId: string | null;
  onBack: () => void;
}

export function EventDetail({ eventId, onBack }: Props) {
  const { t, i18n } = useTranslation('events');
  const locale = intlLocale(i18n.language);

  const { data: event, loading, error, refetch } = useEvent(eventId);
  const registration = useEventRegistration();

  const cancelDialog = useDialog();
  const [accommodations, setAccommodations] = useState('');
  const [justRegisteredTicket, setJustRegisteredTicket] = useState<string | null>(null);

  const format = useMemo(
    () => (event ? deriveFormat(event.is_online, event.city, event.location) : 'in_person'),
    [event],
  );

  const ticketRef = event ? registration.ticketByEvent.get(event.id) ?? null : null;
  const isRegistered = Boolean(ticketRef);
  const isBusy = event ? registration.busyId === event.id : false;

  const handleRegister = async () => {
    if (!event) return;
    const ref = await registration.register(event.id, accommodations.trim() || undefined);
    if (ref) setJustRegisteredTicket(ref);
  };

  const confirmCancel = async () => {
    if (!event) return;
    const ok = await registration.cancel(event.id);
    cancelDialog.close();
    if (ok) setJustRegisteredTicket(null);
  };

  const a11yCodes = (event?.accessibility_features ?? []).filter(Boolean);

  return (
    <div>
      <button className="evt-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      {loading ? (
        <EventsListSkeleton count={3} />
      ) : error ? (
        <EventsErrorState message={error} onRetry={refetch} />
      ) : !event ? (
        <EventsEmptyState
          emoji="🔍"
          title={t('detail.not_found_title', 'Tadbir topilmadi')}
          description={t('detail.not_found_desc', 'Bu tadbir mavjud emas yoki olib tashlangan.')}
        />
      ) : (
        <>
          <div className="evt-detail-hero">
            <span className={`evt-tag evt-tag-${format}`}>
              <span aria-hidden="true">{FORMAT_EMOJI[format]}</span> {t(`format.${format}`, format)}
            </span>
            <h1 className="evt-detail-title">
              <span aria-hidden="true">{CATEGORY_EMOJI[event.category ?? ''] ?? '📅'}</span>{' '}
              {event.title}
            </h1>
            <div className="evt-detail-meta">
              <span className="evt-detail-meta-item">
                <CalendarDays size={14} aria-hidden="true" /> {formatDate(event.start_time, locale)}
              </span>
              {formatTimeRange(event.start_time, event.end_time, locale) && (
                <span className="evt-detail-meta-item">
                  <Clock size={14} aria-hidden="true" />{' '}
                  {formatTimeRange(event.start_time, event.end_time, locale)}
                </span>
              )}
              <span className="evt-detail-meta-item">
                {format === 'online' ? (
                  <Wifi size={14} aria-hidden="true" />
                ) : (
                  <MapPin size={14} aria-hidden="true" />
                )}{' '}
                {event.location || event.city || t('online', 'Onlayn')}
              </span>
              {event.max_attendees != null && (
                <span className="evt-detail-meta-item">
                  <Users size={14} aria-hidden="true" />{' '}
                  {t('detail.capacity', '{{count}} joy', { count: event.max_attendees })}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <section className="evt-panel" aria-labelledby="evt-about-heading">
            <h2 id="evt-about-heading" className="evt-panel-title">
              {t('detail.about', 'Tadbir haqida')}
            </h2>
            {event.description ? (
              <p className="evt-panel-text">{event.description}</p>
            ) : (
              <p className="evt-panel-text evt-muted">
                {t('detail.no_description', 'Tavsif hozircha qoʻshilmagan.')}
              </p>
            )}
          </section>

          {/* Accessibility (real features only) */}
          <section className="evt-panel" aria-labelledby="evt-a11y-heading">
            <h2 id="evt-a11y-heading" className="evt-panel-title">
              <span aria-hidden="true">♿</span> {t('detail.accessibility', 'Maxsus imkoniyatlar')}
            </h2>
            {a11yCodes.length > 0 ? (
              <ul className="evt-a11y-list">
                {a11yCodes.map((code) => (
                  <li key={code} className="evt-a11y-item">
                    <span aria-hidden="true">{A11Y_EMOJI[code] ?? '•'}</span>
                    <span>{t(`a11y.${code}`, code)}</span>
                  </li>
                ))}
              </ul>
            ) : event.is_accessible ? (
              <p className="evt-panel-text">
                {t(
                  'detail.accessible_generic',
                  'Tadbir moslashtirilgan. Aniq imkoniyatlar uchun tashkilotchi bilan bogʻlaning.',
                )}
              </p>
            ) : (
              <p className="evt-panel-text evt-muted">
                {t('detail.a11y_unknown', 'Maxsus imkoniyatlar haqida maʼlumot koʻrsatilmagan.')}
              </p>
            )}
          </section>

          {/* Registration */}
          <section className="evt-panel" aria-labelledby="evt-reg-heading">
            <h2 id="evt-reg-heading" className="evt-panel-title">
              <span aria-hidden="true">🎫</span> {t('detail.registration', 'Roʻyxatdan oʻtish')}
            </h2>

            {/* aria-live success region */}
            <div className="evt-sr-only" role="status" aria-live="polite">
              {justRegisteredTicket
                ? t('detail.reg_success_aria', 'Roʻyxatdan oʻtdingiz. Chipta: {{ref}}', {
                    ref: justRegisteredTicket,
                  })
                : ''}
            </div>

            {isRegistered ? (
              <div className="evt-ticket" role="status">
                <div className="evt-ticket-head">
                  <Check size={18} aria-hidden="true" className="evt-ticket-check" />
                  <span>{t('detail.registered_confirmed', 'Roʻyxatdan oʻtgansiz')}</span>
                </div>
                <div className="evt-ticket-ref">
                  <Ticket size={14} aria-hidden="true" /> {t('detail.ticket_label', 'Chipta')}:{' '}
                  <strong>{ticketRef}</strong>
                </div>
                {format !== 'in_person' && event.meeting_url && (
                  <a
                    className="evt-btn evt-btn-outline evt-btn-sm"
                    href={event.meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkIcon size={14} aria-hidden="true" /> {t('detail.join_link', 'Ulanish havolasi')}
                  </a>
                )}
                <button
                  className="evt-btn evt-btn-outline evt-btn-sm"
                  onClick={cancelDialog.open}
                  disabled={isBusy}
                >
                  {t('detail.cancel_registration', 'Roʻyxatdan oʻtishni bekor qilish')}
                </button>
              </div>
            ) : (
              <div className="evt-reg-form">
                <label className="evt-field" htmlFor="evt-accommodations">
                  <span className="evt-field-label">
                    {t('detail.accommodations_label', 'Maxsus ehtiyojlar (ixtiyoriy)')}
                  </span>
                  <textarea
                    id="evt-accommodations"
                    className="evt-textarea"
                    rows={3}
                    value={accommodations}
                    maxLength={2000}
                    placeholder={t(
                      'detail.accommodations_ph',
                      'Masalan: imo-ishora tarjimoni, gʻildirakli aravacha kirishi…',
                    )}
                    onChange={(e) => setAccommodations(e.target.value)}
                  />
                </label>
                <button
                  className="evt-btn evt-btn-primary evt-btn-block"
                  onClick={handleRegister}
                  disabled={isBusy || !registration.isSignedIn}
                >
                  <CalendarPlus size={16} aria-hidden="true" />{' '}
                  {isBusy
                    ? t('state.saving', 'Saqlanmoqda…')
                    : t('detail.register', 'Roʻyxatdan oʻtish')}
                </button>
                {!registration.isSignedIn && (
                  <p className="evt-panel-text evt-muted" role="note">
                    {t('detail.sign_in_note', 'Roʻyxatdan oʻtish uchun tizimga kiring.')}
                  </p>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* Cancel confirm (destructive) */}
      <Dialog
        isOpen={cancelDialog.isOpen}
        onClose={cancelDialog.close}
        title={t('detail.cancel_title', 'Roʻyxatdan oʻtishni bekor qilasizmi?')}
        {...(event ? { description: t('detail.cancel_desc', 'Tadbir: {{title}}', { title: event.title }) } : {})}
        size="sm"
      >
        <div className="evt-dialog-actions">
          <button className="evt-btn evt-btn-outline" onClick={cancelDialog.close}>
            {t('keep', 'Yoʻq, qoldirish')}
          </button>
          <button
            className="evt-btn evt-btn-danger"
            onClick={confirmCancel}
            disabled={isBusy}
          >
            {t('detail.cancel_confirm', 'Ha, bekor qilish')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
