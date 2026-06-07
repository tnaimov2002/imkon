/**
 * BuddyCircles — real public.chapters + public.chapter_memberships join/leave.
 *
 * Chapters are world-readable (is_active); memberships are user-scoped (RLS ALL).
 * No fabricated circles: an empty list renders an honest empty state, and Join /
 * Leave perform real inserts/deletes with optimistic refetch + sonner feedback.
 * "Full" status is derived from real member_count vs a per-chapter capacity, and
 * a full circle disables Join with a stated reason.
 */
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Users, Calendar, MapPin, AlertCircle, Check, LogOut, Plus } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCircles } from './lib/useBuddyData';
import {
  joinCircle,
  leaveCircle,
  getErrorMessage,
  type ChapterRow,
  type ChapterMembershipRow,
} from './lib/buddyApi';

interface Props {
  onBack: () => void;
}

/**
 * The live chapters schema has no capacity column, so we treat circles as small
 * peer groups with a fixed soft cap. Documented as a deliberate modeling choice;
 * a real capacity column is drafted in audit/raw/db-requests-buddy.sql.
 */
const CIRCLE_CAPACITY = 8;

export function BuddyCircles({ onBack }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const { circles, memberships, loading, error, refetch } = useCircles();
  const [busyId, setBusyId] = useState<string | null>(null);

  const membershipByChapter = useMemo(() => {
    const map: Record<string, ChapterMembershipRow> = {};
    for (const m of memberships) map[m.chapter_id] = m;
    return map;
  }, [memberships]);

  const back = (
    <button className="bud-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  const onJoin = async (chapter: ChapterRow) => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setBusyId(chapter.id);
    const res = await joinCircle(chapter.id, user.id);
    setBusyId(null);
    if (res.error || !res.data) {
      toast.error(res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error));
      return;
    }
    toast.success(t('circles.joinedToast', { name: chapter.name }));
    await refetch();
  };

  const onLeave = async (chapter: ChapterRow, membership: ChapterMembershipRow) => {
    setBusyId(chapter.id);
    const res = await leaveCircle(membership.id);
    setBusyId(null);
    if (res.error) {
      toast.error(res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error));
      return;
    }
    toast.success(t('circles.leftToast', { name: chapter.name }));
    await refetch();
  };

  const header = (
    <>
      <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>
        👥 {t('circles.title')}
      </h1>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>{t('circles.intro')}</p>
    </>
  );

  if (loading) {
    return (
      <div>
        {back}
        {header}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bud-skel" style={{ height: 160 }} aria-hidden="true" />
          ))}
        </div>
        <span className="bud-sr-only" role="status">{t('common.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {back}
        {header}
        <div className="bud-banner bud-banner-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <div>
            <div style={{ fontWeight: 700 }}>{t('common.errorTitle')}</div>
            <div style={{ fontSize: '0.8rem' }}>{getErrorMessage(error)}</div>
            <button
              className="bud-btn bud-btn-outline"
              style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}
              onClick={() => void refetch()}
            >
              {t('common.retry')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (circles.length === 0) {
    return (
      <div>
        {back}
        {header}
        <div className="bud-empty">
          <div className="bud-empty-emoji" aria-hidden="true">🫂</div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>{t('circles.emptyTitle')}</h2>
          <p style={{ fontSize: '0.88rem', maxWidth: 420, margin: '0 auto' }}>{t('circles.emptyBody')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      {header}
      <div role="status" aria-live="polite" className="bud-sr-only">
        {busyId ? t('common.loading') : ''}
      </div>
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {circles.map((c) => {
          const count = c.member_count ?? 0;
          const membership = membershipByChapter[c.id];
          const isMember = membership !== undefined;
          const isFull = !isMember && count >= CIRCLE_CAPACITY;
          const busy = busyId === c.id;
          const titleId = `bud-circle-${c.id}`;
          return (
            <li key={c.id} className="bud-card" aria-labelledby={titleId}>
              <div
                style={{
                  height: 55,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bud-gradient)',
                  fontSize: '1.4rem',
                }}
                aria-hidden="true"
              >
                👥
              </div>
              <div style={{ padding: '0.7rem' }}>
                <div id={titleId} style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.15rem' }}>
                  {c.name}
                </div>
                {c.description && (
                  <p style={{ fontSize: '0.7rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.4rem' }}>
                    {c.description}
                  </p>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.68rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Users size={12} aria-hidden="true" />
                    {t('circles.members', { count, capacity: CIRCLE_CAPACITY })}
                  </div>
                  {(c.city || c.region) && (
                    <div style={{ fontSize: '0.68rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <MapPin size={12} aria-hidden="true" />
                      {[c.city, c.region].filter(Boolean).join(', ')}
                    </div>
                  )}
                  {c.meeting_schedule && (
                    <div style={{ fontSize: '0.68rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={12} aria-hidden="true" />
                      {c.meeting_schedule}
                    </div>
                  )}
                </div>

                {isMember ? (
                  <button
                    className="bud-btn bud-btn-outline"
                    style={{ fontSize: '0.72rem', padding: '0.35rem 0.5rem', width: '100%' }}
                    onClick={() => void onLeave(c, membership)}
                    disabled={busy}
                    aria-busy={busy}
                  >
                    <LogOut size={14} aria-hidden="true" /> {t('circles.leave')}
                  </button>
                ) : isFull ? (
                  <button
                    className="bud-btn bud-btn-outline"
                    style={{ fontSize: '0.72rem', padding: '0.35rem 0.5rem', width: '100%' }}
                    disabled
                    aria-disabled="true"
                    title={t('circles.fullReason')}
                  >
                    {t('circles.full')}
                  </button>
                ) : (
                  <button
                    className="bud-btn bud-btn-primary"
                    style={{ fontSize: '0.72rem', padding: '0.35rem 0.5rem', width: '100%' }}
                    onClick={() => void onJoin(c)}
                    disabled={busy}
                    aria-busy={busy}
                  >
                    <Plus size={14} aria-hidden="true" /> {t('circles.join')}
                  </button>
                )}
                {isMember && (
                  <div style={{ fontSize: '0.65rem', color: '#0d9488', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Check size={12} aria-hidden="true" /> {t('circles.memberBadge')}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
