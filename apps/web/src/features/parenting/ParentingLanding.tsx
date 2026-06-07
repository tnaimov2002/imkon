import { Heart, Users, BookOpen, Shield, Bot, MessageCircle, Scale, Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSupabaseQuery } from '@/hooks/useSupabase';
import type { CommunityGroupRow, ResourceRow } from './parentingApi';

interface Props {
  onGoDisabledParents: () => void; onGoParentsOfPWD: () => void;
  onGoCoach: () => void; onGoCommunity: () => void;
  onGoRights: () => void; onGoPreparing: () => void;
}

export function ParentingLanding({ onGoDisabledParents, onGoParentsOfPWD, onGoCoach, onGoCommunity, onGoRights, onGoPreparing }: Props) {
  const { t } = useTranslation('parenting');

  // Real counts — no fabricated vanity numbers.
  const resources = useSupabaseQuery<ResourceRow>('par_resources', { filters: { published: true }, select: 'id' });
  const groups = useSupabaseQuery<CommunityGroupRow>('par_community_groups', { filters: { is_active: true }, select: 'id' });

  const resourceCount = resources.count ?? resources.data.length;
  const groupCount = groups.count ?? groups.data.length;

  const quickActions = [
    { key: 'Coach', Icon: Bot, handler: onGoCoach },
    { key: 'Community', Icon: MessageCircle, handler: onGoCommunity },
    { key: 'Rights', Icon: Scale, handler: onGoRights },
    { key: 'Preparing', Icon: Sprout, handler: onGoPreparing },
  ] as const;

  return (
    <div>
      <section className="pr-hero" aria-labelledby="pr-hero-heading">
        <div className="pr-hero-badge"><Heart size={14} aria-hidden="true" /> {t('landing.badge')}</div>
        <h1 id="pr-hero-heading" className="pr-hero-title">{t('landing.title')}</h1>
        <p className="pr-hero-sub">{t('landing.subtitle')}</p>
        <div className="pr-hero-stats">
          <div className="pr-hero-stat"><BookOpen size={16} aria-hidden="true" /> <div><strong>{resourceCount}</strong> {t('landing.statsResources')}</div></div>
          <div className="pr-hero-stat"><Users size={16} aria-hidden="true" /> <div><strong>{groupCount}</strong> {t('landing.statsGroups')}</div></div>
          <div className="pr-hero-stat"><Shield size={16} aria-hidden="true" /> <div>{t('landing.quickRightsDesc')}</div></div>
        </div>
      </section>

      {/* Audience Selector */}
      <div className="pr-section">
        <h2 className="pr-section-title" style={{ marginBottom: '1rem' }}>{t('landing.audienceTitle')}</h2>
        <div className="pr-grid-2">
          <button type="button" className="pr-audience-card" onClick={onGoDisabledParents}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">👨‍🦽</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.35rem' }}>{t('landing.disabledParentTitle')}</div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.5 }}>{t('landing.disabledParentDesc')}</p>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <span className="pr-badge pr-badge-rose">{t('landing.badgeAdapted')}</span>
            </div>
          </button>
          <button type="button" className="pr-audience-card" onClick={onGoParentsOfPWD}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">👶</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.35rem' }}>{t('landing.pwdParentTitle')}</div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.5 }}>{t('landing.pwdParentDesc')}</p>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <span className="pr-badge pr-badge-blue">{t('landing.badgeSupport')}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="pr-section">
        <h2 className="pr-section-title" style={{ marginBottom: '1rem' }}>{t('landing.quickTitle')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
          {quickActions.map(({ key, Icon, handler }) => (
            <button key={key} type="button" className="pr-card" onClick={handler} style={{ padding: '1.25rem', textAlign: 'center', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem', color: 'var(--pr-600)' }} aria-hidden="true"><Icon size={26} /></div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.15rem' }}>{t(`landing.quick${key}`)}</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{t(`landing.quick${key}Desc`)}</div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #fecdd3', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }} aria-hidden="true">💪</div>
        <p style={{ fontWeight: 700, fontSize: '1rem', color: '#9f1239', marginBottom: '0.3rem' }}>{t('landing.inspireTitle')}</p>
        <p style={{ fontSize: '0.85rem', color: '#be123c', lineHeight: 1.5 }}>{t('landing.inspireBody')}</p>
      </div>
    </div>
  );
}
