import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle, PlayCircle, Volume2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSigns, useProgress } from './useUslData';
import { useSpeechSynthesis } from './uslHooks';
import { startLesson, completeLesson, SIGN_CATEGORIES, type SignRow, type LearningLevel } from './uslApi';

interface Props {
  onBack: () => void;
}

interface Lesson {
  lessonId: string;
  category: string;
  level: LearningLevel;
  signs: SignRow[];
}

/** Derive the lesson level from the dominant difficulty of its signs. */
function levelFor(signs: SignRow[]): LearningLevel {
  const intermediate = signs.filter((s) => s.difficulty_level === 'intermediate').length;
  return intermediate > signs.length / 2 ? 'intermediate' : 'beginner';
}

export function LearningMode({ onBack }: Props) {
  const { t, i18n } = useTranslation('usl-translator');
  const { user } = useAuth();
  const { data: signs, loading: signsLoading, error: signsError, refetch: refetchSigns } = useSigns();
  const { data: progress, loading: progressLoading, refetch: refetchProgress } = useProgress();
  const tts = useSpeechSynthesis();

  const [active, setActive] = useState<Lesson | null>(null);
  const [busyLesson, setBusyLesson] = useState<string | null>(null);

  // One lesson per real category, signs sorted by usage frequency.
  const lessons = useMemo<Lesson[]>(() => {
    return SIGN_CATEGORIES.map((cat) => {
      const catSigns = signs.filter((s) => s.category === cat);
      return {
        lessonId: `usl-${cat}`,
        category: cat,
        level: levelFor(catSigns),
        signs: catSigns,
      };
    }).filter((l) => l.signs.length > 0);
  }, [signs]);

  const progressByLesson = useMemo(() => {
    const map = new Map<string, { started: boolean; completed: boolean; id: string }>();
    for (const row of progress) {
      const existing = map.get(row.lesson_id);
      map.set(row.lesson_id, {
        started: true,
        completed: existing?.completed || row.completed,
        id: row.id,
      });
    }
    return map;
  }, [progress]);

  const completedCount = useMemo(
    () => progress.filter((p) => p.completed).length,
    [progress],
  );
  const signsLearned = useMemo(() => {
    const set = new Set<string>();
    for (const p of progress) (p.signs_learned ?? []).forEach((s) => set.add(s));
    return set.size;
  }, [progress]);
  const totalLessons = lessons.length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const openLesson = async (lesson: Lesson) => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setActive(lesson);
    const existing = progressByLesson.get(lesson.lessonId);
    if (!existing) {
      setBusyLesson(lesson.lessonId);
      const { error } = await startLesson({
        user_id: user.id,
        lesson_id: lesson.lessonId,
        level: lesson.level,
      });
      setBusyLesson(null);
      if (error) {
        toast.error(t('learnScreen.startFailed'), { description: error });
        return;
      }
      await refetchProgress();
    }
  };

  const finishLesson = async () => {
    if (!active || !user?.id) return;
    const existing = progressByLesson.get(active.lessonId);
    if (!existing) return;
    setBusyLesson(active.lessonId);
    const { error } = await completeLesson({
      id: existing.id,
      signs_learned: active.signs.map((s) => s.word),
      score: 100,
    });
    setBusyLesson(null);
    if (error) {
      toast.error(t('common.saveFailed'), { description: error });
      return;
    }
    toast.success(t('learnScreen.lessonCompleted'));
    await refetchProgress();
    setActive(null);
  };

  const speak = (word: string) => {
    if (tts.supported) tts.speak(word, i18n.language === 'ru' ? 'ru' : 'uz');
  };

  // ── Lesson view ──
  if (active) {
    return (
      <div>
        <button className="usl-back" onClick={() => setActive(null)}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('learnScreen.backToLessons')}
        </button>
        <h1 className="usl-screen-title">🎓 {t('learnScreen.lessonTitle', { category: t(`categories.${active.category}`) })}</h1>
        <p className="usl-screen-sub">{t('learnScreen.lessonIntro')}</p>

        <div className="usl-sign-grid usl-mt">
          {active.signs.map((s) => (
            <div key={s.id} className="usl-sign-card usl-lesson-card">
              <div className="usl-sign-emoji" aria-hidden="true">🤟</div>
              <div className="usl-sign-word">{s.word}</div>
              <button
                type="button"
                className="usl-btn usl-btn-outline usl-btn-sm usl-mt-xs"
                onClick={() => speak(s.word)}
                disabled={!tts.supported}
                aria-label={`${t('dictScreen.speak')}: ${s.word}`}
              >
                <Volume2 size={12} aria-hidden="true" /> {t('dictScreen.speak')}
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="usl-btn usl-btn-primary usl-w-full usl-mt"
          onClick={finishLesson}
          disabled={busyLesson === active.lessonId || progressByLesson.get(active.lessonId)?.completed}
          aria-busy={busyLesson === active.lessonId || undefined}
        >
          <CheckCircle size={14} aria-hidden="true" />
          {progressByLesson.get(active.lessonId)?.completed
            ? t('learnScreen.completed')
            : t('learnScreen.markComplete')}
        </button>
      </div>
    );
  }

  // ── Lesson list view ──
  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">🎓 {t('learnScreen.title')}</h1>
      <p className="usl-screen-sub">{t('learnScreen.subtitle')}</p>

      {/* Real progress widget */}
      <div className="usl-progress-card">
        <div className="usl-progress-ring" aria-hidden="true">
          {completedCount}<span className="usl-progress-ring-total">/{totalLessons}</span>
        </div>
        <div className="usl-progress-body">
          <div className="usl-progress-title">{t('learnScreen.progressTitle')}</div>
          <div
            className="usl-progress-bar"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('learnScreen.progressTitle')}
          >
            <div className="usl-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="usl-progress-summary">
            {progressLoading
              ? t('common.loading')
              : completedCount === 0 && signsLearned === 0
                ? t('learnScreen.noProgress')
                : t('learnScreen.progressSummary', { completed: completedCount, signs: signsLearned })}
          </div>
        </div>
      </div>

      {/* States */}
      {signsLoading && (
        <div className="usl-mt" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="usl-lesson-row usl-lesson-row-skeleton" />
          ))}
        </div>
      )}

      {!signsLoading && signsError && (
        <div className="usl-state-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{t('common.error')}</span>
          <button type="button" className="usl-btn usl-btn-outline usl-btn-sm" onClick={() => void refetchSigns()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {!signsLoading && !signsError && (
        <div className="usl-mt">
          {lessons.map((lesson) => {
            const state = progressByLesson.get(lesson.lessonId);
            return (
              <button
                key={lesson.lessonId}
                type="button"
                className="usl-lesson-row"
                onClick={() => openLesson(lesson)}
                aria-busy={busyLesson === lesson.lessonId || undefined}
              >
                <div className="usl-lesson-icon" data-completed={state?.completed || undefined}>
                  {state?.completed ? <CheckCircle size={18} aria-hidden="true" /> : <PlayCircle size={18} aria-hidden="true" />}
                </div>
                <div className="usl-lesson-info">
                  <div className="usl-lesson-name">{t(`categories.${lesson.category}`)}</div>
                  <div className="usl-lesson-meta">
                    <span className="usl-badge usl-badge-green">{t('learnScreen.lessonSigns', { count: lesson.signs.length })}</span>
                    <span className="usl-badge usl-badge-blue">
                      {lesson.level === 'intermediate' ? t('learnScreen.levelIntermediate') : t('learnScreen.levelBeginner')}
                    </span>
                    {state?.completed && (
                      <span className="usl-badge usl-badge-lime">{t('learnScreen.completed')}</span>
                    )}
                    {state && !state.completed && (
                      <span className="usl-badge usl-badge-amber">{t('learnScreen.started')}</span>
                    )}
                  </div>
                </div>
                <span className="usl-lesson-cta">
                  {state?.completed
                    ? t('learnScreen.continue')
                    : state
                      ? t('learnScreen.continue')
                      : t('learnScreen.start')}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
