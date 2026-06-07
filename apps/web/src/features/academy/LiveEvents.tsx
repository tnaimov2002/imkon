/**
 * LiveEvents — real events & webinars from public.events.
 *
 * Replaces the fully fabricated "live now / upcoming / recordings" mock. Events
 * are read from public.events (public read) and split into upcoming vs. past by
 * comparing start_time to now. Registration writes a real row to
 * public.event_registrations (RLS scoped to auth.uid()) behind a confirmation
 * Dialog, with an optional accommodations note; already-registered events are
 * detected from the user's own rows (no fake "registered" affordances). All
 * states (loading / error / empty / signed-out) are honest, and there are no
 * invented viewer counts, speakers or recordings.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft, Radio, Calendar, MapPin, Video, Users, Loader2, RefreshCw,
  CheckCircle, ExternalLink,
} from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './academyApi';
import type { AcademyEvent } from './academyApi';
import { eventCategoryLabel } from './academyLabels';

interface Props {
  onBack: () => void;
}

function formatDateTime(iso: string, lang: string): string {
  try {
    const locale = lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LiveEvents({ onBack }: Props) {
  const { t, i18n } = useTranslation('academy');
  const lang = i18n.language;
  const { session } = useAuth();
  const regDialog = useDialog();

  const [events, setEvents] = useState<AcademyEvent[]>([]);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<AcademyEvent | null>(null);
  const [accommodations, setAccommodations] = useState('');
  const [registering, setRegistering] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [list, ids] = await Promise.all([
        api.listEvents(40),
        session ? api.getMyEventRegistrationIds() : Promise.resolve<string[]>([]),
      ]);
      setEvents(list);
      setRegisteredIds(new Set(ids));
    } catch {
      setError(true);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const openRegister = useCallback((ev: AcademyEvent) => {
    setSelected(ev);
    setAccommodations('');
    regDialog.open();
  }, [regDialog]);

  const handleRegister = useCallback(async () => {
    if (!selected) return;
    if (!session) {
      toast.error(t('live.sign_in_required'));
      return;
    }
    setRegistering(true);
    try {
      const result = await api.registerForEvent(selected.id, accommodations);
      setRegisteredIds((prev) => new Set(prev).add(selected.id));
      regDialog.close();
      toast.success(
        result.status === 'already_registered' ? t('live.already_registered') : t('live.register_success'),
      );
    } catch {
      toast.error(t('live.register_error'));
    } finally {
      setRegistering(false);
    }
  }, [selected, session, accommodations, regDialog, t]);

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.start_time).getTime() >= now);
  const past = events.filter((e) => new Date(e.start_time).getTime() < now);

  const renderCard = (e: AcademyEvent, isPast: boolean) => {
    const isRegistered = registeredIds.has(e.id);
    return (
      <div key={e.id} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: e.is_online ? '#eff6ff' : '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {e.is_online ? <Video size={20} aria-hidden="true" style={{ color: '#1e40af' }} /> : <MapPin size={20} aria-hidden="true" style={{ color: '#047857' }} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{e.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.15rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Calendar size={12} aria-hidden="true" /> {formatDateTime(e.start_time, lang)}
              </span>
              {e.city && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{e.city}</span>
                </>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
              <span className="acad-badge acad-badge-blue">{eventCategoryLabel(t, e.category)}</span>
              <span className="acad-badge acad-badge-green">{e.is_online ? t('live.online') : t('live.in_person')}</span>
              {e.is_accessible && <span className="acad-badge acad-badge-amber">{t('live.accessible')}</span>}
            </div>
          </div>
          {!isPast && (
            isRegistered ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', fontWeight: 600, color: '#059669', flexShrink: 0 }}>
                <CheckCircle size={14} aria-hidden="true" /> {t('live.registered')}
              </span>
            ) : (
              <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.7rem', flexShrink: 0 }} onClick={() => openRegister(e)}>
                {t('live.register')}
              </button>
            )
          )}
        </div>
        {!isPast && isRegistered && e.is_online && e.meeting_url && (
          <a href={e.meeting_url} target="_blank" rel="noopener noreferrer" className="acad-btn acad-btn-primary" style={{ marginTop: '0.6rem', fontSize: '0.75rem', padding: '0.35rem 0.8rem' }}>
            <ExternalLink size={14} aria-hidden="true" /> {t('live.join_link')}
          </a>
        )}
      </div>
    );
  };

  return (
    <div>
      <button className="acad-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{t('live.title')}</h1>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
            <Loader2 className="acad-spin" size={32} aria-label={t('common.loading')} style={{ color: '#047857' }} />
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Radio size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', marginBottom: '1rem', fontSize: '0.88rem' }}>{t('live.error')}</p>
            <button className="acad-btn acad-btn-outline" onClick={load}>
              <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Radio size={40} aria-hidden="true" style={{ color: '#d1d5db', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#4b5563', fontSize: '0.88rem' }}>{t('live.empty')}</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="acad-section">
                <h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>{t('live.upcoming')}</h2>
                {upcoming.map((e) => renderCard(e, false))}
              </div>
            )}
            {past.length > 0 && (
              <div className="acad-section">
                <h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>{t('live.past')}</h2>
                {past.map((e) => renderCard(e, true))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Registration confirmation Dialog */}
      <Dialog isOpen={regDialog.isOpen} onClose={regDialog.close} title={t('live.register_dialog_title')} size="md">
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: '#ecfdf5', borderRadius: 12, padding: '0.85rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#065f46' }}>{selected.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#047857', marginTop: '0.2rem' }}>
                {formatDateTime(selected.start_time, lang)}
              </div>
            </div>
            <div>
              <label htmlFor="acad-accommodations" style={{ fontWeight: 600, fontSize: '0.82rem', display: 'block', marginBottom: '0.3rem' }}>
                {t('live.accommodations_label')}
              </label>
              <textarea
                id="acad-accommodations"
                value={accommodations}
                onChange={(e) => setAccommodations(e.target.value)}
                placeholder={t('live.accommodations_placeholder')}
                style={{ width: '100%', minHeight: 70, padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>
            {!session && (
              <div style={{ color: '#92400e', background: '#fffbeb', borderRadius: 10, padding: '0.6rem 0.75rem', fontSize: '0.82rem', fontWeight: 600 }}>
                {t('live.sign_in_required')}
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="acad-btn acad-btn-primary" style={{ flex: 1 }} onClick={handleRegister} disabled={registering || !session}>
                {registering ? <Loader2 className="acad-spin" size={16} aria-hidden="true" /> : <Users size={16} aria-hidden="true" />}
                {t('live.register_confirm')}
              </button>
              <button className="acad-btn acad-btn-outline" style={{ flex: 1 }} onClick={regDialog.close}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
