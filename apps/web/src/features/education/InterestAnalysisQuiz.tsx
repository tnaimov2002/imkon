/**
 * InterestAnalysisQuiz — Structured quiz that validates the discovery insights.
 * Questions + analysis come from the real ai-chat edge function; if the AI is
 * unreachable an honest "unavailable" state is shown — never canned questions.
 */
import { useState, useEffect, useCallback, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Loader2, LogOut, AlertCircle } from 'lucide-react';
import * as api from './educationApi';
import { AiUnavailableError } from './educationApi';
import type { QuizQuestion } from './educationApi';
import { AssessmentExitModal } from './AssessmentExitModal';

interface InterestAnalysisQuizProps {
  assessmentId: string;
  discoveryData: Record<string, unknown>;
  onComplete: (quizData: Record<string, unknown>) => void;
  onBack: () => void;
  onSkipToCatalog: () => void;
}

export function InterestAnalysisQuiz({
  assessmentId,
  discoveryData,
  onComplete,
  onBack,
  onSkipToCatalog,
}: InterestAnalysisQuizProps) {
  const { t } = useTranslation('education');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [generateFailed, setGenerateFailed] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const loadQuiz = useCallback(async () => {
    setLoading(true);
    setGenerateFailed(false);
    try {
      const q = await api.generateQuiz(discoveryData);
      setQuestions(q);
    } catch {
      // AiUnavailableError or parse failure — surface honestly, no canned bank.
      setQuestions([]);
      setGenerateFailed(true);
    } finally {
      setLoading(false);
    }
  }, [discoveryData]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  const selectAnswer = (questionId: string, optionId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    const q = questions[currentIdx];
    if (!q || !assessmentId) return;
    api.saveQuizResponse({
      assessmentId,
      questionId,
      questionText: { text: q.text },
      answerValue: { optionId, optionText: q.options.find(o => o.id === optionId)?.text ?? '' },
    }).catch(() => toast.error(t('quiz.save_error')));
  };

  const goNext = () => {
    if (currentIdx < questions.length - 1) setCurrentIdx(prev => prev + 1);
  };

  const goPrev = () => {
    if (currentIdx > 0) setCurrentIdx(prev => prev - 1);
  };

  const submitQuiz = async () => {
    setAnalyzing(true);
    try {
      const quizData = {
        answers,
        question_count: questions.length,
        completed_at: new Date().toISOString(),
      };

      try {
        await api.saveAssessment({ assessmentId, quizData, status: 'quiz_completed' });
      } catch {
        toast.error(t('quiz.save_error'));
      }

      const results = await api.analyzeAssessment(discoveryData, quizData);

      try {
        await api.saveAssessment({
          assessmentId,
          assessmentResults: results as unknown as Record<string, unknown>,
          status: 'results_generated',
        });
      } catch {
        toast.error(t('quiz.save_error'));
      }

      onComplete(results as unknown as Record<string, unknown>);
    } catch (err) {
      // Analysis unavailable — pass an honest error marker; Results shows it.
      if (err instanceof AiUnavailableError) {
        toast.error(t('results.unavailable_body'));
      }
      onComplete({ error: true });
    } finally {
      setAnalyzing(false);
    }
  };

  // ── Roving-tabindex radiogroup keyboard handling ──
  const onOptionKeyDown = (e: KeyboardEvent, idx: number, count: number) => {
    let next = idx;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      next = (idx + 1) % count;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      next = (idx - 1 + count) % count;
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = count - 1;
    } else {
      return;
    }
    e.preventDefault();
    const q = questions[currentIdx];
    const opt = q?.options[next];
    if (q && opt) {
      selectAnswer(q.id, opt.id);
      optionRefs.current[next]?.focus();
    }
  };

  // ── Exit handlers ──────────────────────────
  const handleExitContinue = () => setShowExitModal(false);

  const handleExitSaveResume = async () => {
    try {
      await api.saveAssessment({
        assessmentId,
        quizData: { partial_answers: answers, current_question: currentIdx },
        status: 'abandoned',
      });
    } catch {
      toast.error(t('quiz.save_error'));
    }
    setShowExitModal(false);
    onBack();
  };

  const handleExitSkipToCatalog = async () => {
    try {
      await api.saveAssessment({ assessmentId, status: 'skipped' });
    } catch {
      /* best-effort */
    }
    setShowExitModal(false);
    onSkipToCatalog();
  };

  const isAlmostDone = questions.length > 0 && currentIdx >= questions.length - 2;

  if (loading) {
    return (
      <div className="edu-loading" aria-busy="true">
        <Loader2 className="edu-loading__spinner" aria-label={t('courses.loading')} />
      </div>
    );
  }

  if (generateFailed) {
    return (
      <div className="edu-catalog__empty" role="alert" style={{ minHeight: 320 }}>
        <AlertCircle size={48} style={{ color: '#d97706' }} aria-hidden="true" />
        <h2 style={{ margin: '8px 0 4px', fontWeight: 700 }}>{t('quiz.ai_unavailable_title')}</h2>
        <p>{t('quiz.ai_unavailable_body')}</p>
        <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="edu-btn edu-btn--primary" onClick={loadQuiz}>{t('quiz.retry')}</button>
          <button className="edu-btn edu-btn--outline" onClick={onSkipToCatalog}>{t('exit_modal.skip_to_catalog')}</button>
        </div>
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="edu-quiz__analyzing" role="status" aria-live="polite">
        <Loader2 className="edu-quiz__analyzing-spinner" aria-hidden="true" />
        <p className="edu-quiz__analyzing-text">{t('quiz.analyzing')}</p>
      </div>
    );
  }

  const question = questions[currentIdx];
  if (!question) return null;

  const isLastQuestion = currentIdx === questions.length - 1;
  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <>
      <div className="edu-quiz">
        {/* Header with exit button */}
        <div className="edu-quiz__header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h1 className="edu-quiz__title">{t('quiz.title')}</h1>
            <button
              className="edu-chat__exit"
              onClick={() => setShowExitModal(true)}
              data-testid="exit-assessment"
              title={t('exit_modal.skip_to_catalog')}
              aria-label={t('exit_modal.skip_to_catalog')}
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="edu-chat__exit-text">{t('exit_modal.skip_to_catalog')}</span>
            </button>
          </div>
          <div
            className="edu-quiz__progress-bar"
            role="progressbar"
            aria-valuenow={currentIdx + 1}
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-label={t('quiz.progress', { current: currentIdx + 1, total: questions.length })}
          >
            <div className="edu-quiz__progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p className="edu-quiz__progress-text">
            {t('quiz.progress', { current: currentIdx + 1, total: questions.length })}
          </p>
        </div>

        {/* Question */}
        <div className="edu-quiz__question" key={question.id}>
          <p className="edu-quiz__question-text" id={`q-${question.id}`}>{question.text}</p>
          <div className="edu-quiz__options" role="radiogroup" aria-labelledby={`q-${question.id}`}>
            {question.options.map((option, idx) => {
              const selected = answers[question.id] === option.id;
              // Roving tabindex: selected option (or first when none) is tabbable.
              const tabbable = selected || (!answers[question.id] && idx === 0);
              return (
                <button
                  key={option.id}
                  ref={el => { optionRefs.current[idx] = el; }}
                  className={`edu-quiz__option ${selected ? 'edu-quiz__option--selected' : ''}`}
                  onClick={() => selectAnswer(question.id, option.id)}
                  onKeyDown={e => onOptionKeyDown(e, idx, question.options.length)}
                  role="radio"
                  aria-checked={selected}
                  tabIndex={tabbable ? 0 : -1}
                  data-testid="quiz-option"
                >
                  <div className="edu-quiz__option-radio" aria-hidden="true" />
                  <span>{option.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="edu-quiz__nav">
          <button
            className="edu-btn edu-btn--outline"
            onClick={currentIdx === 0 ? onBack : goPrev}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            {currentIdx === 0 ? t('discovery.back') : t('quiz.prev')}
          </button>

          {isLastQuestion ? (
            <button
              className="edu-btn edu-btn--primary"
              onClick={submitQuiz}
              disabled={!answers[question.id]}
            >
              {t('quiz.submit')}
            </button>
          ) : (
            <button
              className="edu-btn edu-btn--primary"
              onClick={goNext}
              disabled={!answers[question.id]}
            >
              {t('quiz.next')}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <AssessmentExitModal
        open={showExitModal}
        onClose={() => setShowExitModal(false)}
        onContinue={handleExitContinue}
        onSaveResume={handleExitSaveResume}
        onSkipToCatalog={handleExitSkipToCatalog}
        variant="quiz"
        almostDone={isAlmostDone}
      />
    </>
  );
}
