import { useTranslation } from 'react-i18next';
import { ArrowLeft, Users, Calendar, Mail, Phone, MapPin, Info, Video } from 'lucide-react';
import { useChapterDetail } from './useChaptersData';
import { ChapterLoading, ChapterError, ChapterEmpty } from './ChapterStates';
import type { Chapter } from './chaptersApi';

interface Props {
  chapter: Chapter;
  onBack: () => void;
  onJoin: () => void;
}

function formatDateTime(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function ChapterDetail({ chapter, onBack, onJoin }: Props) {
  const { t, i18n } = useTranslation('chapters');
  // Re-fetch the canonical chapter (and its events) by id so the detail is live,
  // not just the summary row passed from the list.
  const { chapter: live, events, state, refetch } = useChapterDetail(chapter.id);
  const data = live ?? chapter;

  return (
    <div>
      <button type="button" className="chp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <section className="chp-detail-hero" aria-labelledby="chp-detail-heading">
        <MapPin size={28} aria-hidden="true" />
        <h1 id="chp-detail-heading" className="chp-detail-hero__title">{data.name}</h1>
        <div className="chp-detail-hero__meta">
          <span><Users size={14} aria-hidden="true" /> {t('list.members_count', { count: data.member_count })}</span>
          {data.region && <span><MapPin size={14} aria-hidden="true" /> {data.region}</span>}
          {data.meeting_schedule && <span><Calendar size={14} aria-hidden="true" /> {data.meeting_schedule}</span>}
        </div>
      </section>

      {data.description && <p className="chp-detail-desc">{data.description}</p>}

      {/* Contact (real fields, only if present) */}
      {(data.contact_email || data.contact_phone) && (
        <section className="chp-section" aria-labelledby="chp-contact-heading">
          <h2 id="chp-contact-heading" className="chp-section-title chp-section-title--sm">📞 {t('detail.contact_title')}</h2>
          <div className="chp-contact">
            {data.contact_email && (
              <a className="chp-contact__item" href={`mailto:${data.contact_email}`}>
                <Mail size={15} aria-hidden="true" /> {data.contact_email}
              </a>
            )}
            {data.contact_phone && (
              <a className="chp-contact__item" href={`tel:${data.contact_phone}`}>
                <Phone size={15} aria-hidden="true" /> {data.contact_phone}
              </a>
            )}
          </div>
        </section>
      )}

      {/* Upcoming events — real public.events filtered by chapter city */}
      <section className="chp-section" aria-labelledby="chp-events-heading">
        <h2 id="chp-events-heading" className="chp-section-title chp-section-title--sm">📅 {t('detail.events_title')}</h2>
        <div aria-live="polite">
          {state === 'loading' ? (
            <ChapterLoading label={t('detail.events_loading')} />
          ) : state === 'error' ? (
            <ChapterError title={t('detail.events_error')} retryLabel={t('common.retry')} onRetry={refetch} />
          ) : events.length === 0 ? (
            <ChapterEmpty title={t('detail.events_empty')} hint={t('detail.events_empty_hint')} />
          ) : (
            <div className="chp-event-list">
              {events.map((e) => (
                <article key={e.id} className="chp-event-card">
                  <div className="chp-event-card__title">{e.title}</div>
                  <div className="chp-event-card__meta">
                    <Calendar size={13} aria-hidden="true" /> {formatDateTime(e.start_time, i18n.language)}
                    <span className="chp-event-card__format">
                      {e.is_online ? (
                        <><Video size={13} aria-hidden="true" /> {t('detail.format_online')}</>
                      ) : (
                        <><MapPin size={13} aria-hidden="true" /> {e.location || e.city || t('detail.format_in_person')}</>
                      )}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Honest: leadership roster is not fabricated */}
      <section className="chp-section" aria-labelledby="chp-leaders-heading">
        <h2 id="chp-leaders-heading" className="chp-section-title chp-section-title--sm">👑 {t('detail.leaders_title')}</h2>
        <div className="chp-notice">
          <Info size={18} aria-hidden="true" />
          <p>{t('detail.leaders_pending')}</p>
        </div>
      </section>

      <div className="chp-section-foot">
        <button type="button" className="chp-btn chp-btn-primary chp-btn--wide" onClick={onJoin}>
          <Users size={16} aria-hidden="true" /> {t('detail.join_cta', { name: data.name })}
        </button>
      </div>
    </div>
  );
}
