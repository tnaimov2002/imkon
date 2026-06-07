/**
 * DevelopmentTracker — Track a child's developmental milestones.
 *
 * Areas: speech, motor, social, cognitive, self_care (matches child_milestones.area).
 * Toggling a milestone persists to public.child_milestones (per child) with an
 * optimistic update + rollback on failure and a sonner toast. Requires the parent
 * to have at least one registered child.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Check, Clock, ChevronDown, ChevronUp, Baby, AlertCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useChildren, useMilestones } from './useBolalarData';
import { MILESTONE_CATALOG, TRACKER_AREAS } from './milestoneCatalog';
import { setMilestoneAchieved, type MilestoneArea, type ChildMilestoneRow } from './bolalarApi';

interface DevelopmentTrackerProps {
  onBack: () => void;
  onManageChildren: () => void;
}

const AREA_COLOR: Record<MilestoneArea, string> = {
  general: '#0d9488',
  speech: '#1d4ed8',
  motor: '#15803d',
  social: '#7c3aed',
  cognitive: '#b45309',
  self_care: '#be123c',
};

const AREA_EMOJI: Record<MilestoneArea, string> = {
  general: '⭐',
  speech: '🗣️',
  motor: '🏃',
  social: '🤝',
  cognitive: '🧠',
  self_care: '🪥',
};

export function DevelopmentTracker({ onBack, onManageChildren }: DevelopmentTrackerProps) {
  const { t } = useTranslation('bolalar');
  const { user } = useAuth();
  const { data: children, loading: childrenLoading, error: childrenError } = useChildren();

  const [childId, setChildId] = useState<string | null>(null);
  const [activeArea, setActiveArea] = useState<MilestoneArea | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  // Default to the first child once loaded.
  useEffect(() => {
    if (!childId && children.length > 0) {
      setChildId(children[0]!.id);
    }
  }, [children, childId]);

  const { byKey, loading: milestonesLoading, error: milestonesError, refetch, applyOptimistic, setSnapshot } =
    useMilestones(childId);

  const isAchieved = useCallback((key: string) => byKey[key]?.achieved === true, [byKey]);

  const toggle = useCallback(
    async (key: string, area: MilestoneArea) => {
      if (!user?.id || !childId) {
        toast.error(t('common.signInRequired'));
        return;
      }
      const snapshot = { ...byKey };
      const nextAchieved = !isAchieved(key);
      setPendingKey(key);
      // optimistic
      applyOptimistic(null, key, nextAchieved);

      const result = await setMilestoneAchieved({
        user_id: user.id,
        child_id: childId,
        milestone_key: key,
        area,
        achieved: nextAchieved,
      });
      setPendingKey(null);

      if (result.error || !result.data) {
        // rollback
        setSnapshot(snapshot);
        toast.error(t('tracker.toast.saveFailed'));
        return;
      }
      // reconcile with server row
      applyOptimistic(result.data as ChildMilestoneRow, key, nextAchieved);
      toast.success(nextAchieved ? t('tracker.toast.marked') : t('tracker.toast.unmarked'));
    },
    [user?.id, childId, byKey, isAchieved, applyOptimistic, setSnapshot, t],
  );

  const visibleMilestones = useMemo(
    () => (activeArea ? MILESTONE_CATALOG.filter((m) => m.area === activeArea) : MILESTONE_CATALOG),
    [activeArea],
  );

  const totalCompleted = MILESTONE_CATALOG.filter((m) => isAchieved(m.key)).length;
  const overallProgress = Math.round((totalCompleted / MILESTONE_CATALOG.length) * 100);

  const areaStats = TRACKER_AREAS.map((area) => {
    const areaMs = MILESTONE_CATALOG.filter((m) => m.area === area);
    const done = areaMs.filter((m) => isAchieved(m.key)).length;
    return {
      area,
      total: areaMs.length,
      completed: done,
      percent: areaMs.length > 0 ? Math.round((done / areaMs.length) * 100) : 0,
    };
  });

  const noChildren = !childrenLoading && !childrenError && children.length === 0;

  return (
    <div className="bolalar-tracker">
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="bolalar-section-header__text">
          <h1 className="bolalar-section-title">{t('tracker.title')}</h1>
          <p className="bolalar-section-subtitle">
            {childId
              ? t('tracker.progressSummary', { done: totalCompleted, total: MILESTONE_CATALOG.length })
              : t('tracker.subtitle')}
          </p>
        </div>
      </div>

      {/* Children loading / error */}
      {childrenLoading && (
        <div className="bolalar-card-grid" aria-hidden="true">
          <div className="bolalar-skeleton-card" />
        </div>
      )}
      {childrenError && (
        <div className="bolalar-state bolalar-state--error" role="alert">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.error')}</p>
        </div>
      )}

      {/* No children — prompt to add */}
      {noChildren && (
        <div className="bolalar-state bolalar-state--empty">
          <Baby className="h-10 w-10" aria-hidden="true" />
          <h2 className="bolalar-state__title">{t('tracker.noChildTitle')}</h2>
          <p className="bolalar-state__desc">{t('tracker.noChildDesc')}</p>
          <button className="bolalar-btn bolalar-btn--primary" onClick={onManageChildren}>
            {t('tracker.addChildCta')}
          </button>
        </div>
      )}

      {/* Child selector */}
      {!noChildren && !childrenLoading && children.length > 0 && (
        <div className="bolalar-child-select">
          <label htmlFor="bolalar-tracker-child" className="bolalar-label">
            {t('tracker.selectChild')}
          </label>
          <select
            id="bolalar-tracker-child"
            className="bolalar-input"
            value={childId ?? ''}
            onChange={(e) => {
              setChildId(e.target.value);
              setExpandedKey(null);
              setActiveArea(null);
            }}
          >
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Milestones content */}
      {childId && (
        <>
          {milestonesError && (
            <div className="bolalar-state bolalar-state--error" role="alert">
              <AlertCircle className="h-8 w-8" aria-hidden="true" />
              <p>{t('common.error')}</p>
              <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm" onClick={() => void refetch()}>
                {t('common.retry')}
              </button>
            </div>
          )}

          {/* Overall progress */}
          <div className="bolalar-progress-overview">
            <div className="bolalar-progress-ring">
              <svg viewBox="0 0 120 120" className="bolalar-progress-ring__svg" role="img" aria-label={t('tracker.overallAria', { percent: overallProgress })}>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="url(#bolalarProgressGradient)"
                  strokeWidth="8"
                  strokeDasharray={`${overallProgress * 3.27} 327`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                />
                <defs>
                  <linearGradient id="bolalarProgressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="bolalar-progress-ring__text" aria-hidden="true">
                <span className="bolalar-progress-ring__percent">{overallProgress}%</span>
                <span className="bolalar-progress-ring__label">{t('tracker.overall')}</span>
              </div>
            </div>

            <div className="bolalar-category-bars" role="group" aria-label={t('tracker.filterLabel')}>
              {areaStats.map(({ area, completed, total, percent }) => (
                <button
                  key={area}
                  className={`bolalar-category-bar ${activeArea === area ? 'bolalar-category-bar--active' : ''}`}
                  onClick={() => setActiveArea(activeArea === area ? null : area)}
                  aria-pressed={activeArea === area}
                >
                  <div className="bolalar-category-bar__header">
                    <span>
                      <span aria-hidden="true">{AREA_EMOJI[area]} </span>
                      {t(`areas.${area}`)}
                    </span>
                    <span className="bolalar-category-bar__count">
                      {completed}/{total}
                    </span>
                  </div>
                  <div className="bolalar-category-bar__track">
                    <div
                      className="bolalar-category-bar__fill"
                      style={{ width: `${percent}%`, backgroundColor: AREA_COLOR[area] }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Milestone list */}
          {milestonesLoading ? (
            <div className="bolalar-milestones" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="bolalar-skeleton-row" />
              ))}
            </div>
          ) : (
            <ul className="bolalar-milestones">
              {visibleMilestones.map((m) => {
                const achieved = isAchieved(m.key);
                const isExpanded = expandedKey === m.key;
                const detailsId = `bolalar-ms-details-${m.key}`;
                const row = byKey[m.key];
                return (
                  <li
                    key={m.key}
                    className={`bolalar-milestone ${achieved ? 'bolalar-milestone--done' : ''}`}
                  >
                    <button
                      className="bolalar-milestone__check"
                      onClick={() => void toggle(m.key, m.area)}
                      disabled={pendingKey === m.key}
                      style={{
                        borderColor: AREA_COLOR[m.area],
                        ...(achieved ? { backgroundColor: AREA_COLOR[m.area] } : {}),
                      }}
                      aria-pressed={achieved}
                      aria-label={
                        achieved
                          ? t('tracker.uncheckAria', { title: t(`milestoneDefs.${m.key}.title`) })
                          : t('tracker.checkAria', { title: t(`milestoneDefs.${m.key}.title`) })
                      }
                    >
                      {achieved && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      className="bolalar-milestone__content"
                      onClick={() => setExpandedKey(isExpanded ? null : m.key)}
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                    >
                      <div className="bolalar-milestone__header">
                        <h3 className="bolalar-milestone__title">{t(`milestoneDefs.${m.key}.title`)}</h3>
                        <span className="bolalar-milestone__age">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('tracker.ageMonths', { range: m.ageRange })}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <span className="bolalar-milestone__category" style={{ color: AREA_COLOR[m.area] }}>
                        <span aria-hidden="true">{AREA_EMOJI[m.area]} </span>
                        {t(`areas.${m.area}`)}
                      </span>
                    </button>
                    <div id={detailsId} className="bolalar-milestone__details" hidden={!isExpanded}>
                      <p>{t(`milestoneDefs.${m.key}.desc`)}</p>
                      {achieved && row?.achieved_at && (
                        <p className="bolalar-milestone__date">
                          ✅ {t('tracker.achievedOn', { date: row.achieved_at.slice(0, 10) })}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
