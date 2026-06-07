/**
 * InterestAnalysisQuiz — Structured quiz to validate discovery chat insights.
 * Includes persistent exit option and save-draft support.
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Loader2, LogOut } from 'lucide-react';
import * as api from './educationApi';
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
  const [analyzing, setAnalyzing] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Generate quiz questions
  useEffect(() => {
    async function loadQuiz() {
      try {
        const q = await api.generateQuiz(discoveryData);
        setQuestions(q.length > 0 ? q : []);
      } catch {
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [discoveryData]);

  const selectAnswer = (questionId: string, optionId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    const q = questions[currentIdx];
    if (!q) return;
    api.saveQuizResponse({
      assessmentId,
      questionId,
      questionText: { text: q.text },
      answerValue: { optionId, optionText: q.options.find(o => o.id === optionId)?.text ?? '' },
    }).catch(err => console.error('Failed to save quiz response:', err));
  };

  const goNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const submitQuiz = async () => {
    setAnalyzing(true);
    try {
      const quizData = {
        answers,
        question_count: questions.length,
        completed_at: new Date().toISOString(),
      };

      await api.saveAssessment({
        assessmentId,
        quizData,
        status: 'quiz_completed',
      });

      const results = await api.analyzeAssessment(discoveryData, quizData);

      await api.saveAssessment({
        assessmentId,
        assessmentResults: results as unknown as Record<string, unknown>,
        status: 'results_generated',
      });

      onComplete(results as unknown as Record<string, unknown>);
    } catch (err) {
      console.error('Assessment analysis failed:', err);
      onComplete({ error: true });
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
    } catch (err) {
      console.error('Failed to save quiz draft:', err);
    }
    setShowExitModal(false);
    onBack();
  };

  const handleExitSkipToCatalog = async () => {
    try {
      await api.saveAssessment({
        assessmentId,
        status: 'skipped',
      });
    } catch (err) {
      console.error('Failed to save skip status:', err);
    }
    setShowExitModal(false);
    onSkipToCatalog();
  };

  // Is user near the end? (for "almost done" message)
  const isAlmostDone = questions.length > 0 && currentIdx >= questions.length - 2;

  if (loading) {
    return (
      <div className="edu-loading">
        <Loader2 className="edu-loading__spinner" />
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="edu-quiz__analyzing">
        <Loader2 className="edu-quiz__analyzing-spinner" />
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
              <LogOut size={16} />
              <span className="edu-chat__exit-text">{t('exit_modal.skip_to_catalog')}</span>
            </button>
          </div>
          <div className="edu-quiz__progress-bar">
            <div
              className="edu-quiz__progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="edu-quiz__progress-text">
            {t('quiz.progress', { current: currentIdx + 1, total: questions.length })}
          </p>
        </div>

        {/* Question */}
        <div className="edu-quiz__question" key={question.id}>
          <p className="edu-quiz__question-text">{question.text}</p>
          <div className="edu-quiz__options" role="radiogroup" aria-label={question.text}>
            {question.options.map(option => (
              <button
                key={option.id}
                className={`edu-quiz__option ${answers[question.id] === option.id ? 'edu-quiz__option--selected' : ''}`}
                onClick={() => selectAnswer(question.id, option.id)}
                role="radio"
                aria-checked={answers[question.id] === option.id}
                data-testid="quiz-option"
              >
                <div className="edu-quiz__option-radio" />
                <span>{option.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="edu-quiz__nav">
          <button
            className="edu-btn edu-btn--outline"
            onClick={currentIdx === 0 ? onBack : goPrev}
          >
            <ChevronLeft size={16} />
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
              <ChevronRight size={16} />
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
