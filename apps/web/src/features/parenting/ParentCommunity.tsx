import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Users, Calendar, RefreshCw, Loader2, Info, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSupabaseQuery } from '@/hooks/useSupabase';
import { SkeletonCard } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { localize } from './localized';
import {
  requestGroupJoin,
  requestMeetupRegistration,
  resolveMeetupDate,
  type CommunityGroupRow,
  type MeetupRow,
} from './parentingApi';

interface Props { onBack: () => void; }

export function ParentCommunity({ onBack }: Props) {
  const { t, i18n } = useTranslation('parenting');
  const { user } = useAuth();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [joining, setJoining] = useState<string | null>(null);
  const [joined, setJoined] = useState<Set<string>>(new Set());
  const [registering, setRegistering] = useState<string | null>(null);
  const [registered, setRegistered] = useState<Set<string>>(new Set());

  useEffect(() => { headingRef.current?.focus(); }, []);

  const groups = useSupabaseQuery<CommunityGroupRow>('par_community_groups', {
    filters: { is_active: true },
    orderBy: { column: 'created_at', ascending: true },
  });
  const meetups = useSupabaseQuery<MeetupRow>('par_meetups', {
    orderBy: { column: 'created_at', ascending: true },
  });

  const handleJoin = async (g: CommunityGroupRow) => {
    if (!user?.id) { toast.error(t('common.loginRequired')); return; }
    const name = localize(g.name, i18n.language) || g.id;
    setJoining(g.id);
    const { ok, error } = await requestGroupJoin(user.id, name);
    setJoining(null);
    if (ok) {
      setJoined((prev) => new Set(prev).add(g.id));
      toast.success(t('communityScreen.joinRequested'));
    } else {
      toast.error(error ?? t('communityScreen.joinError'));
    }
  };

  const handleRegister = async (m: MeetupRow) => {
    if (!user?.id) { toast.error(t('common.loginRequired')); return; }
    const title = localize(m.title, i18n.language) || m.id;
    setRegistering(m.id);
    const { ok, error } = await requestMeetupRegistration(user.id, title);
    setRegistering(null);
    if (ok) {
      setRegistered((prev) => new Set(prev).add(m.id));
      toast.success(t('communityScreen.registered'));
    } else {
      toast.error(error ?? t('communityScreen.registerError'));
    }
  };

  const formatMeetupDate = (m: MeetupRow): string => {
    const d = resolveMeetupDate(m.schedule);
    if (!d) return '';
    const date = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long' }).format(d);
    const time = m.schedule?.time ?? '';
    return [date, time].filter(Boolean).join(', ');
  };

  return (
    <div>
      <button type="button" className="pr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 ref={headingRef} tabIndex={-1} className="pr-section-title pr-screen-heading" style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>
        {t('communityScreen.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('communityScreen.subtitle')}</p>

      {/* Groups */}
      <div className="pr-section">
        <h2 className="pr-section-title">{t('communityScreen.groupsTitle')}</h2>

        <div role="note" className="pr-note">
          <Info size={15} aria-hidden="true" style={{ marginTop: '2px', flexShrink: 0 }} />
          <span>{t('communityScreen.membershipNote')}</span>
        </div>

        {groups.loading && (
          <div className="pr-grid" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {!groups.loading && groups.error && (
          <div role="alert" className="pr-error-box">
            <p>{t('common.error')}</p>
            <button type="button" className="pr-btn pr-btn-outline" onClick={() => void groups.refetch()}>
              <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        )}

        {!groups.loading && !groups.error && groups.data.length === 0 && (
          <div role="status" className="pr-empty-box">{t('communityScreen.groupsEmpty')}</div>
        )}

        {!groups.loading && !groups.error && groups.data.length > 0 && (
          <div className="pr-grid">
            {groups.data.map((g) => {
              const name = localize(g.name, i18n.language);
              const desc = localize(g.description, i18n.language);
              const isJoining = joining === g.id;
              const isJoined = joined.has(g.id);
              return (
                <article key={g.id} className="pr-community-card" aria-label={name}>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{desc}</div>
                  </div>
                  {g.member_count != null && (
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.75rem' }}>
                      <Users size={12} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {t('communityScreen.members', { count: g.member_count })}
                    </div>
                  )}
                  <button
                    type="button"
                    className="pr-btn pr-btn-primary"
                    style={{ width: '100%', fontSize: '0.8rem' }}
                    onClick={() => void handleJoin(g)}
                    disabled={isJoining || isJoined}
                  >
                    {isJoining && <Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" />}
                    {isJoined ? t('communityScreen.joinRequested') : isJoining ? t('communityScreen.joining') : t('communityScreen.join')}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Meetups */}
      <div className="pr-section">
        <h2 className="pr-section-title">{t('communityScreen.meetupsTitle')}</h2>

        <div role="note" className="pr-note">
          <Info size={15} aria-hidden="true" style={{ marginTop: '2px', flexShrink: 0 }} />
          <span>{t('communityScreen.registrationNote')}</span>
        </div>

        {meetups.loading && (
          <div aria-hidden="true">
            {Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {!meetups.loading && meetups.error && (
          <div role="alert" className="pr-error-box">
            <p>{t('common.error')}</p>
            <button type="button" className="pr-btn pr-btn-outline" onClick={() => void meetups.refetch()}>
              <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
            </button>
          </div>
        )}

        {!meetups.loading && !meetups.error && meetups.data.length === 0 && (
          <div role="status" className="pr-empty-box">{t('communityScreen.meetupsEmpty')}</div>
        )}

        {!meetups.loading && !meetups.error && meetups.data.map((m) => {
          const title = localize(m.title, i18n.language);
          const desc = localize(m.description, i18n.language);
          const when = formatMeetupDate(m);
          const typeLabel = m.meeting_type === 'online' ? t('communityScreen.typeOnline') : t('communityScreen.typeInPerson');
          const isRegistering = registering === m.id;
          const isRegistered = registered.has(m.id);
          return (
            <article key={m.id} className="pr-meetup-row" aria-label={title}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{title}</div>
                {desc && <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.3rem' }}>{desc}</div>}
                <div style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {when && <span><Calendar size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {when}</span>}
                  <span>{typeLabel}</span>
                  {m.location && <span><MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {m.location}</span>}
                  {m.max_participants != null && (
                    <span><Users size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {t('communityScreen.participants', { current: m.current_participants ?? 0, max: m.max_participants })}</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="pr-btn pr-btn-outline"
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                onClick={() => void handleRegister(m)}
                disabled={isRegistering || isRegistered}
              >
                {isRegistering && <Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" />}
                {isRegistered ? t('communityScreen.registered') : isRegistering ? t('communityScreen.registering') : t('communityScreen.register')}
              </button>
            </article>
          );
        })}
      </div>

      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h2 className="pr-section-title" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{t('communityScreen.rulesTitle')}</h2>
        <ul style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.8, margin: 0, paddingLeft: '1.2rem' }}>
          <li>{t('communityScreen.rule1')}</li>
          <li>{t('communityScreen.rule2')}</li>
          <li>{t('communityScreen.rule3')}</li>
          <li>{t('communityScreen.rule4')}</li>
          <li>{t('communityScreen.rule5')}</li>
        </ul>
      </div>
    </div>
  );
}
