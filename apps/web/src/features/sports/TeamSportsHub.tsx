/**
 * TeamSportsHub — team sports & events from real sp_teams / sp_events.
 * Join/leave write real rows to sp_team_members (RLS-scoped). Team contact is
 * revealed only for the user's joined teams (real contact_info on the row).
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, MapPin, Calendar, Mail, Phone, CheckCircle2, LogOut } from 'lucide-react';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useTeams, useEvents, useMyTeamMemberships, useActivities } from './useSportsData';
import { joinTeam, leaveTeam, type TeamRow } from './sportsApi';
import { localizedText } from './localized';
import {
  activityEmoji,
  eventDateParts,
  SportsError,
  SportsEmpty,
  SportsSkeletonGrid,
} from './sportsShared';

interface Props {
  onBack: () => void;
}

const WEEKDAY_LABELS: Record<string, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

function scheduleText(s: TeamRow['practice_schedule']): string {
  if (!s) return '';
  const days = (s.days ?? []).map((d) => WEEKDAY_LABELS[d] ?? d).join(', ');
  return [days, s.time].filter(Boolean).join(' · ');
}

export function TeamSportsHub({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { user } = useAuth();

  const { data: teams, loading: teamsLoading, error: teamsError, refetch: refetchTeams } = useTeams();
  const { data: events, loading: eventsLoading, error: eventsError, refetch: refetchEvents } = useEvents();
  const { data: memberships, refetch: refetchMemberships } = useMyTeamMemberships();
  const { data: activities } = useActivities();

  const [joinTarget, setJoinTarget] = useState<TeamRow | null>(null);
  const [leaveTarget, setLeaveTarget] = useState<TeamRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const joinedIds = useMemo(() => new Set(memberships.map((m) => m.team_id)), [memberships]);
  const sportName = useMemo(() => {
    const map = new Map<string, { name: string; slug: string }>();
    for (const a of activities) map.set(a.id, { name: localizedText(a.name, lang), slug: a.slug });
    return map;
  }, [activities, lang]);

  async function handleJoin() {
    if (!joinTarget) return;
    if (!user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setSubmitting(true);
    const res = await joinTeam({ team_id: joinTarget.id, user_id: user.id });
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('teams.join_error'), res.error ? { description: res.error } : undefined);
      return;
    }
    toast.success(t('teams.join_success'));
    setJoinTarget(null);
    void refetchMemberships();
  }

  async function handleLeave() {
    if (!leaveTarget) return;
    if (!user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setSubmitting(true);
    const res = await leaveTeam({ team_id: leaveTarget.id, user_id: user.id });
    setSubmitting(false);
    if (!res.data) {
      toast.error(t('teams.leave_error'), res.error ? { description: res.error } : undefined);
      return;
    }
    toast.success(t('teams.leave_success'));
    setLeaveTarget(null);
    void refetchMemberships();
  }

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('teams.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('teams.subtitle')}</p>

      {/* Teams */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">{t('teams.active_teams')}</h2>
        </div>

        {teamsLoading && <SportsSkeletonGrid count={3} label={t('common.loading')} />}

        {!teamsLoading && teamsError && (
          <SportsError
            title={t('states.error_title')}
            description={t('states.error_desc')}
            retryLabel={t('common.retry')}
            onRetry={() => void refetchTeams()}
          />
        )}

        {!teamsLoading && !teamsError && teams.length === 0 && (
          <SportsEmpty emoji="👥" title={t('teams.empty_title')} description={t('teams.empty_desc')} />
        )}

        {!teamsLoading && !teamsError && teams.length > 0 && (
          <div className="sp-team-grid">
            {teams.map((team) => {
              const sport = team.sport_activity_id ? sportName.get(team.sport_activity_id) : undefined;
              const joined = joinedIds.has(team.id);
              const achievements = team.achievements?.items ?? [];
              const canJoin = team.is_accepting_members && !joined;
              return (
                <div key={team.id} className="sp-team-card">
                  <div className="sp-team-sport">
                    <span aria-hidden="true">{activityEmoji(sport?.slug ?? null, null)}</span> {sport?.name ?? ''}
                  </div>
                  <div className="sp-team-name">{team.name}</div>
                  <div className="sp-team-info">
                    {team.location && (
                      <>
                        <MapPin size={12} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                        {team.location}
                      </>
                    )}
                    {scheduleText(team.practice_schedule) && (
                      <>
                        {' · '}
                        <Calendar size={12} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                        {scheduleText(team.practice_schedule)}
                      </>
                    )}
                  </div>

                  {achievements.length > 0 && (
                    <div style={{ marginBottom: '0.5rem' }}>
                      {achievements.map((a, i) => (
                        <span key={i} className="sp-badge paralympic" style={{ marginRight: '0.25rem' }}>
                          🏆 {localizedText(a.title, lang)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Real contact reveal — only for teams the user has joined */}
                  {joined && team.contact_info && (
                    <div className="sp-team-contact">
                      <span className="sp-team-contact-label">{t('teams.contact')}:</span>
                      {team.contact_info.email && (
                        <a href={`mailto:${team.contact_info.email}`} className="sp-team-contact-link">
                          <Mail size={12} aria-hidden="true" /> {team.contact_info.email}
                        </a>
                      )}
                      {team.contact_info.phone && (
                        <a href={`tel:${team.contact_info.phone}`} className="sp-team-contact-link">
                          <Phone size={12} aria-hidden="true" /> {team.contact_info.phone}
                        </a>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    <span className="sp-team-count">
                      {team.max_members != null
                        ? t('teams.members', { current: team.member_count ?? 0, max: team.max_members })
                        : t('teams.members_open', { current: team.member_count ?? 0 })}
                    </span>
                    {joined ? (
                      <button
                        type="button"
                        className="sp-btn sp-btn-outline"
                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.75rem' }}
                        onClick={() => setLeaveTarget(team)}
                      >
                        <LogOut size={14} aria-hidden="true" /> {t('teams.leave')}
                      </button>
                    ) : canJoin ? (
                      <button
                        type="button"
                        className="sp-btn sp-btn-primary"
                        style={{ padding: '0.4rem 0.9rem', fontSize: '0.75rem' }}
                        onClick={() => setJoinTarget(team)}
                      >
                        {t('teams.join')}
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600 }}>{t('teams.full')}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Events */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">{t('events.title')}</h2>
        </div>

        {eventsLoading && <SportsSkeletonGrid count={3} label={t('common.loading')} />}

        {!eventsLoading && eventsError && (
          <SportsError
            title={t('states.error_title')}
            description={t('states.error_desc')}
            retryLabel={t('common.retry')}
            onRetry={() => void refetchEvents()}
          />
        )}

        {!eventsLoading && !eventsError && events.length === 0 && (
          <SportsEmpty emoji="📅" title={t('events.empty_title')} description={t('events.empty_desc')} />
        )}

        {!eventsLoading && !eventsError &&
          events.map((e) => {
            const { day, month } = eventDateParts(e.start_at, lang);
            const acc = Object.entries(e.accessibility_features ?? {}).filter(([, v]) => v === true);
            return (
              <div key={e.id} className="sp-event-card">
                <div className="sp-event-date-box" aria-hidden="true">
                  <span className="day">{day}</span>
                  <span className="month">{month}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="sp-event-title">{e.name}</div>
                  <div className="sp-event-location">
                    📍 {e.location}
                    {e.organizer && ` · ${e.organizer}`}
                  </div>
                  {acc.length > 0 && (
                    <div className="sp-activity-badges" style={{ justifyContent: 'flex-start', marginTop: '0.5rem' }}>
                      {acc.map(([k]) => (
                        <span key={k} className="sp-badge">
                          ♿ {t(`events.accessibility.${k}`, { defaultValue: k })}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {e.event_type && (
                  <span className="sp-badge" style={{ alignSelf: 'flex-start' }}>
                    {t(`events.type.${e.event_type}`, { defaultValue: e.event_type })}
                  </span>
                )}
              </div>
            );
          })}
      </div>

      {/* Join confirm */}
      <Dialog
        isOpen={joinTarget !== null}
        onClose={() => !submitting && setJoinTarget(null)}
        title={joinTarget ? t('teams.join_confirm_title', { name: joinTarget.name }) : ''}
        description={t('teams.join_confirm_desc')}
        size="md"
      >
        {joinTarget && (
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="sp-btn sp-btn-outline" onClick={() => setJoinTarget(null)} disabled={submitting}>
              {t('common.cancel')}
            </button>
            <button type="button" className="sp-btn sp-btn-primary" onClick={() => void handleJoin()} disabled={submitting}>
              <CheckCircle2 size={16} aria-hidden="true" /> {t('teams.join')}
            </button>
          </div>
        )}
      </Dialog>

      {/* Leave confirm (destructive) */}
      <Dialog
        isOpen={leaveTarget !== null}
        onClose={() => !submitting && setLeaveTarget(null)}
        title={leaveTarget ? t('teams.leave_confirm_title', { name: leaveTarget.name }) : ''}
        description={t('teams.leave_confirm_desc')}
        size="sm"
      >
        {leaveTarget && (
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="sp-btn sp-btn-outline" onClick={() => setLeaveTarget(null)} disabled={submitting}>
              {t('common.cancel')}
            </button>
            <button type="button" className="sp-btn sp-btn-danger" onClick={() => void handleLeave()} disabled={submitting}>
              <LogOut size={16} aria-hidden="true" /> {t('teams.leave')}
            </button>
          </div>
        )}
      </Dialog>
    </div>
  );
}
