/**
 * GoalTracker — Create, edit, progress, complete and delete personal goals.
 *
 * Backed by public.goals (own CRUD, RLS-scoped) through useGoals. Every mutation
 * goes through the DB and refetches; completing or deleting a goal asks for
 * confirmation. The expand control is a real button with aria-expanded, the
 * average-progress stat is guarded against an empty list, and all copy is i18n.
 */
import { useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft, Plus, Target, Trash2, ChevronDown, ChevronUp, Star, Trophy, CheckCircle2, RotateCcw, Loader2,
} from 'lucide-react';
import { Dialog, useDialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useGoals } from './useMentorData';
import {
  GOAL_CATEGORY_KEYS, computeGoalStats,
  type GoalCategory, type GoalRow,
} from './mentorApi';

interface GoalTrackerProps {
  onBack: () => void;
}

type Filter = 'all' | 'active' | 'completed';

const CATEGORY_META: Record<GoalCategory, { color: string; emoji: string }> = {
  personal: { color: '#ec4899', emoji: '🌟' },
  education: { color: '#3b82f6', emoji: '📚' },
  employment: { color: '#8b5cf6', emoji: '💼' },
  health: { color: '#16a34a', emoji: '💚' },
  social: { color: '#d97706', emoji: '🤝' },
};

export function GoalTracker({ onBack }: GoalTrackerProps) {
  const { t } = useTranslation('mentor');
  const { user } = useAuth();
  const { goals, loading, error, create, update, remove, mutating } = useGoals();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  // Add/edit form modal
  const formDialog = useDialog();
  const [editing, setEditing] = useState<GoalRow | null>(null);
  const [fTitle, setFTitle] = useState('');
  const [fDescription, setFDescription] = useState('');
  const [fCategory, setFCategory] = useState<GoalCategory>('personal');
  const [fTargetDate, setFTargetDate] = useState('');

  // Confirm dialogs
  const deleteDialog = useDialog();
  const [pendingDelete, setPendingDelete] = useState<GoalRow | null>(null);
  const completeDialog = useDialog();
  const [pendingComplete, setPendingComplete] = useState<GoalRow | null>(null);

  const stats = useMemo(() => computeGoalStats(goals), [goals]);

  const displayGoals = useMemo(() => {
    if (filter === 'active') return goals.filter((g) => g.status === 'active');
    if (filter === 'completed') return goals.filter((g) => g.status === 'completed');
    return goals;
  }, [goals, filter]);

  const openAdd = useCallback(() => {
    if (!user?.id) {
      toast.error(t('goals.loginRequired'));
      return;
    }
    setEditing(null);
    setFTitle('');
    setFDescription('');
    setFCategory('personal');
    setFTargetDate('');
    formDialog.open();
  }, [user?.id, t, formDialog]);

  const openEdit = useCallback((goal: GoalRow) => {
    setEditing(goal);
    setFTitle(goal.title);
    setFDescription(goal.description ?? '');
    setFCategory(goal.category);
    setFTargetDate(goal.target_date ?? '');
    formDialog.open();
  }, [formDialog]);

  const submitForm = useCallback(async () => {
    const title = fTitle.trim();
    if (!title) return;
    if (editing) {
      const ok = await update(editing.id, {
        title,
        description: fDescription.trim() || null,
        category: fCategory,
        target_date: fTargetDate || null,
      });
      if (ok) {
        toast.success(t('goals.updateSuccess'));
        formDialog.close();
      } else {
        toast.error(t('goals.updateError'));
      }
      return;
    }
    const desc = fDescription.trim();
    const ok = await create({
      title,
      category: fCategory,
      targetDate: fTargetDate || null,
      ...(desc ? { description: desc } : {}),
    });
    if (ok) {
      toast.success(t('goals.createSuccess'));
      formDialog.close();
    } else {
      toast.error(t('goals.createError'));
    }
  }, [fTitle, fDescription, fCategory, fTargetDate, editing, update, create, t, formDialog]);

  const changeProgress = useCallback(async (goal: GoalRow, progress: number) => {
    const next = Math.max(0, Math.min(100, progress));
    const status = next >= 100 ? 'completed' : goal.status === 'completed' ? 'active' : goal.status;
    const ok = await update(goal.id, { progress: next, status });
    if (!ok) toast.error(t('goals.updateError'));
  }, [update, t]);

  const confirmComplete = useCallback(async () => {
    if (!pendingComplete) return;
    const ok = await update(pendingComplete.id, { status: 'completed', progress: 100 });
    completeDialog.close();
    setPendingComplete(null);
    if (ok) toast.success(t('goals.completeSuccess'));
    else toast.error(t('goals.updateError'));
  }, [pendingComplete, update, completeDialog, t]);

  const reopenGoal = useCallback(async (goal: GoalRow) => {
    const ok = await update(goal.id, { status: 'active', progress: Math.min(goal.progress, 99) });
    if (ok) toast.success(t('goals.updateSuccess'));
    else toast.error(t('goals.updateError'));
  }, [update, t]);

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    const ok = await remove(pendingDelete.id);
    deleteDialog.close();
    setPendingDelete(null);
    if (ok) toast.success(t('goals.deleteSuccess'));
    else toast.error(t('goals.deleteError'));
  }, [pendingDelete, remove, deleteDialog, t]);

  const subtitle =
    stats.total === 0
      ? t('goals.subtitleEmpty')
      : t('goals.subtitle', { active: stats.active, completed: stats.completed });

  return (
    <div className="mentor-goals">
      {/* Header */}
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="mentor-section-header__text">
          <h1 className="mentor-section-title">{t('goals.title')}</h1>
          <p className="mentor-section-subtitle">{subtitle}</p>
        </div>
        <button className="mentor-btn mentor-btn--primary" onClick={openAdd}>
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('goals.add')}
        </button>
      </div>

      {/* Stats Bar — real, guarded average */}
      <div className="mentor-goals__stats">
        <div className="mentor-goals__stat">
          <Trophy className="h-5 w-5" style={{ color: '#f59e0b' }} aria-hidden="true" />
          <span>{t('goals.statCompleted', { count: stats.completed })}</span>
        </div>
        <div className="mentor-goals__stat">
          <Target className="h-5 w-5" style={{ color: '#ef4444' }} aria-hidden="true" />
          <span>{t('goals.statActive', { count: stats.active })}</span>
        </div>
        <div className="mentor-goals__stat">
          <Star className="h-5 w-5" style={{ color: '#8b5cf6' }} aria-hidden="true" />
          <span>
            {stats.averageProgress == null
              ? t('goals.statAverageNone')
              : t('goals.statAverage', { value: stats.averageProgress })}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mentor-filter-tabs" role="tablist" aria-label={t('goals.title')}>
        {(['all', 'active', 'completed'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={`mentor-filter-tab ${filter === f ? 'mentor-filter-tab--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? t('goals.filterAll') : f === 'active' ? t('goals.filterActive') : t('goals.filterCompleted')}
          </button>
        ))}
      </div>

      {/* Goals List */}
      {loading ? (
        <div className="mentor-goals__list" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mentor-goal-card mentor-skeleton-card" />
          ))}
        </div>
      ) : error ? (
        <p className="mentor-state mentor-state--error" role="alert">{t('goals.error')}</p>
      ) : goals.length === 0 ? (
        <p className="mentor-state mentor-state--empty">{t('goals.empty')}</p>
      ) : displayGoals.length === 0 ? (
        <p className="mentor-state mentor-state--empty">{t('goals.emptyFiltered')}</p>
      ) : (
        <div className="mentor-goals__list">
          {displayGoals.map((goal) => {
            const meta = CATEGORY_META[goal.category];
            const isExpanded = expandedId === goal.id;
            const isDone = goal.status === 'completed';
            const panelId = `goal-panel-${goal.id}`;
            return (
              <div key={goal.id} className={`mentor-goal-card ${isDone ? 'mentor-goal-card--done' : ''}`}>
                <button
                  type="button"
                  className="mentor-goal-card__header"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isExpanded ? null : goal.id)}
                >
                  <span className="mentor-goal-card__emoji" aria-hidden="true">{meta.emoji}</span>
                  <span className="mentor-goal-card__info">
                    <span className="mentor-goal-card__title">{goal.title}</span>
                    <span className="mentor-goal-card__category" style={{ color: meta.color }}>
                      {t(`goals.category${goal.category.charAt(0).toUpperCase()}${goal.category.slice(1)}`)}
                    </span>
                  </span>
                  <span className="mentor-goal-card__progress-ring" aria-hidden="true">
                    <svg viewBox="0 0 36 36" className="mentor-mini-ring">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke={meta.color} strokeWidth="3"
                        strokeDasharray={`${goal.progress * 0.975} 97.5`} strokeLinecap="round" transform="rotate(-90 18 18)" />
                    </svg>
                    <span className="mentor-mini-ring__text">{goal.progress}%</span>
                  </span>
                  <span className="mentor-goal-card__chevron" aria-hidden="true">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </span>
                </button>

                <div className="mentor-goal-card__bar" aria-hidden="true">
                  <div className="mentor-goal-card__bar-fill" style={{ width: `${goal.progress}%`, backgroundColor: meta.color }} />
                </div>

                {isExpanded && (
                  <div id={panelId} className="mentor-goal-card__panel">
                    {goal.description && <p className="mentor-goal-card__desc">{goal.description}</p>}

                    {!isDone && (
                      <div className="mentor-goal-card__progress-edit">
                        <label htmlFor={`progress-${goal.id}`} className="mentor-goal-card__progress-label">
                          {t('goals.progressTitle')}
                        </label>
                        <div className="mentor-goal-card__slider-row">
                          <input
                            id={`progress-${goal.id}`}
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={goal.progress}
                            disabled={mutating}
                            aria-label={t('goals.progressSlider')}
                            aria-valuetext={t('goals.progressLabel', { value: goal.progress })}
                            onChange={(e) => changeProgress(goal, Number(e.target.value))}
                            className="mentor-range"
                          />
                          <span className="mentor-goal-card__progress-val">{goal.progress}%</span>
                        </div>
                      </div>
                    )}

                    <div className="mentor-goal-card__actions">
                      {isDone ? (
                        <button className="mentor-btn mentor-btn--outline" onClick={() => reopenGoal(goal)} disabled={mutating}>
                          <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('goals.reopen')}
                        </button>
                      ) : (
                        <button
                          className="mentor-btn mentor-btn--primary"
                          onClick={() => { setPendingComplete(goal); completeDialog.open(); }}
                          disabled={mutating}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('goals.markComplete')}
                        </button>
                      )}
                      <button className="mentor-btn mentor-btn--outline" onClick={() => openEdit(goal)} disabled={mutating}>
                        {t('common.edit')}
                      </button>
                      <button
                        className="mentor-btn mentor-btn--danger"
                        onClick={() => { setPendingDelete(goal); deleteDialog.open(); }}
                        disabled={mutating}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('common.delete')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Dialog
        isOpen={formDialog.isOpen}
        onClose={formDialog.close}
        title={editing ? t('goals.modalEditTitle') : t('goals.modalAddTitle')}
        size="md"
      >
        <div className="mentor-form">
          <div className="mentor-form-group">
            <label htmlFor="goal-title">{t('goals.fieldTitle')}</label>
            <input
              id="goal-title"
              type="text"
              className="mentor-input"
              value={fTitle}
              onChange={(e) => setFTitle(e.target.value)}
              placeholder={t('goals.fieldTitlePlaceholder')}
            />
          </div>
          <div className="mentor-form-group">
            <label htmlFor="goal-desc">{t('goals.fieldDescription')}</label>
            <textarea
              id="goal-desc"
              className="mentor-textarea"
              value={fDescription}
              onChange={(e) => setFDescription(e.target.value)}
              placeholder={t('goals.fieldDescriptionPlaceholder')}
              rows={3}
            />
          </div>
          <div className="mentor-form-group">
            <span className="mentor-form-label" id="goal-cat-label">{t('goals.fieldCategory')}</span>
            <div className="mentor-category-selector" role="radiogroup" aria-labelledby="goal-cat-label">
              {GOAL_CATEGORY_KEYS.map((key) => {
                const meta = CATEGORY_META[key];
                const active = fCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`mentor-category-option ${active ? 'mentor-category-option--active' : ''}`}
                    onClick={() => setFCategory(key)}
                    style={active ? { borderColor: meta.color, color: meta.color } : {}}
                  >
                    <span aria-hidden="true">{meta.emoji}</span>{' '}
                    {t(`goals.category${key.charAt(0).toUpperCase()}${key.slice(1)}`)}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mentor-form-group">
            <label htmlFor="goal-date">{t('goals.fieldTargetDate')}</label>
            <input
              id="goal-date"
              type="date"
              className="mentor-input"
              value={fTargetDate}
              onChange={(e) => setFTargetDate(e.target.value)}
            />
          </div>
          <div className="mentor-form-actions">
            <button className="mentor-btn mentor-btn--outline" onClick={formDialog.close}>{t('common.cancel')}</button>
            <button className="mentor-btn mentor-btn--primary" onClick={submitForm} disabled={!fTitle.trim() || mutating}>
              {mutating ? <Loader2 className="h-4 w-4 mentor-spin" aria-hidden="true" /> : <Target className="h-4 w-4" aria-hidden="true" />}
              {editing ? t('goals.saveConfirm') : t('goals.addConfirm')}
            </button>
          </div>
        </div>
      </Dialog>

      {/* Complete confirm */}
      <Dialog
        isOpen={completeDialog.isOpen}
        onClose={() => { completeDialog.close(); setPendingComplete(null); }}
        title={t('goals.markComplete')}
        {...(pendingComplete ? { description: pendingComplete.title } : {})}
        size="sm"
      >
        <div className="mentor-form-actions">
          <button className="mentor-btn mentor-btn--outline" onClick={() => { completeDialog.close(); setPendingComplete(null); }}>
            {t('common.cancel')}
          </button>
          <button className="mentor-btn mentor-btn--primary" onClick={confirmComplete} disabled={mutating}>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('goals.markComplete')}
          </button>
        </div>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        isOpen={deleteDialog.isOpen}
        onClose={() => { deleteDialog.close(); setPendingDelete(null); }}
        title={t('goals.deleteTitle')}
        {...(pendingDelete ? { description: t('goals.deleteBody', { title: pendingDelete.title }) } : {})}
        size="sm"
      >
        <div className="mentor-form-actions">
          <button className="mentor-btn mentor-btn--outline" onClick={() => { deleteDialog.close(); setPendingDelete(null); }}>
            {t('common.cancel')}
          </button>
          <button className="mentor-btn mentor-btn--danger" onClick={confirmDelete} disabled={mutating}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('goals.deleteConfirm')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
