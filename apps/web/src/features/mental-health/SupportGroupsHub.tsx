import { useState } from 'react';
import { ArrowLeft, Users, Calendar, RefreshCw, Loader2, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSupabaseQuery } from '@/hooks/useSupabase';
import { SkeletonCard } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { localize } from './localized';
import { requestGroupJoin, type SupportGroupRow } from './mentalHealthApi';

interface Props { onBack: () => void; }

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

export function SupportGroupsHub({ onBack }: Props) {
  const { t, i18n } = useTranslation('mental-health');
  const { user } = useAuth();
  const [requesting, setRequesting] = useState<string | null>(null);
  const [requested, setRequested] = useState<Set<string>>(new Set());
  const { data, loading, error, refetch } = useSupabaseQuery<SupportGroupRow>('mh_support_groups', {
    filters: { is_active: true },
    orderBy: { column: 'created_at', ascending: true },
  });

  const formatSchedule = (g: SupportGroupRow): string => {
    if (!g.schedule) return '';
    const dayKey = g.schedule.day?.toLowerCase();
    const day = dayKey && DAY_KEYS.includes(dayKey as (typeof DAY_KEYS)[number]) ? t(`groups.day.${dayKey}`) : '';
    return [day, g.schedule.time].filter(Boolean).join(', ');
  };

  const handleJoin = async (g: SupportGroupRow) => {
    const groupName = localize(g.name, i18n.language) || g.id;
    if (!user?.id) {
      toast.error(t('common.loginRequired'));
      return;
    }
    setRequesting(g.id);
    const { ok, error: joinError } = await requestGroupJoin(user.id, groupName);
    setRequesting(null);
    if (ok) {
      setRequested((prev) => new Set(prev).add(g.id));
      toast.success(t('groups.joinRequested'));
    } else {
      toast.error(joinError ?? t('groups.joinError'));
    }
  };

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('groups.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }}>{t('groups.subtitle')}</p>

      <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '0.75rem 1rem', border: '1px solid #bfdbfe', display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <Info size={15} style={{ color: '#1e40af', marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
        <span style={{ fontSize: '0.75rem', color: '#1e40af', lineHeight: 1.5 }}>{t('groups.membershipNote')}</span>
      </div>

      {loading && (
        <div className="mh-grid-2" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && error && (
        <div role="alert" style={{ background: '#fee2e2', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #fecaca', textAlign: 'center' }}>
          <p style={{ color: '#991b1b', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{t('common.error')}</p>
          <button className="mh-btn mh-btn-outline" onClick={() => void refetch()}>
            <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div role="status" style={{ background: 'white', borderRadius: '14px', padding: '2rem', border: '1.5px solid #f3f4f6', textAlign: 'center', color: '#6b7280', fontSize: '0.85rem' }}>
          {t('groups.empty')}
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <div className="mh-grid-2">
          {data.map((g) => {
            const name = localize(g.name, i18n.language);
            const desc = localize(g.description, i18n.language);
            const schedule = formatSchedule(g);
            const isRequesting = requesting === g.id;
            const isRequested = requested.has(g.id);
            const formatLabel = g.format ? t(`groups.format.${g.format}`, { defaultValue: g.format }) : '';
            return (
              <article key={g.id} className="mh-therapist-card" aria-label={name}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{name}</div>
                  <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{desc}</div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {g.member_count != null && (
                    <span><Users size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {g.max_members != null ? t('groups.members', { current: g.member_count, max: g.max_members }) : t('groups.membersShort', { count: g.member_count })}</span>
                  )}
                  {schedule && <span><Calendar size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {schedule}</span>}
                </div>
                <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  {formatLabel && <span className="mh-badge mh-badge-violet">{formatLabel}</span>}
                  {g.facilitator_name && <span className="mh-badge mh-badge-green">{t('groups.facilitator', { name: g.facilitator_name })}</span>}
                </div>
                <button
                  type="button"
                  className="mh-btn mh-btn-primary"
                  style={{ width: '100%', fontSize: '0.8rem' }}
                  onClick={() => void handleJoin(g)}
                  disabled={isRequesting || isRequested}
                >
                  {isRequesting && <Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" />}
                  {isRequested ? t('groups.joinRequested') : isRequesting ? t('groups.joining') : t('groups.join')}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
