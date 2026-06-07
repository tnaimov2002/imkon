import { useState } from 'react';
import { ThumbsUp, ThumbsDown, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { submitPageFeedback } from '../pagesApi';

interface FeedbackWidgetProps {
  pagePath: string;
}

type Status = 'idle' | 'submitting' | 'submitted' | 'error';

/**
 * Page feedback — wired to the deployed `page-feedback-submit` edge function.
 *
 * Honesty: the "thank you" state only appears when the function returns success.
 * On failure the user sees a real, retryable error — no silent fail and no fake
 * success. Buttons are disabled while a request is in flight.
 */
export function FeedbackWidget({ pagePath }: FeedbackWidgetProps) {
  const { t } = useTranslation('pages');
  const [status, setStatus] = useState<Status>('idle');

  async function handleFeedback(isHelpful: boolean) {
    setStatus('submitting');
    const res = await submitPageFeedback(pagePath, isHelpful);
    if (res.error) {
      setStatus('error');
      return;
    }
    setStatus('submitted');
  }

  if (status === 'submitted') {
    return (
      <div className="page-feedback" role="status" aria-live="polite">
        <p className="page-feedback__thanks">✓ {t('feedback.thanks')}</p>
      </div>
    );
  }

  return (
    <div className="page-feedback">
      <p className="page-feedback__question" id={`feedback-q-${pagePath}`}>
        {t('feedback.question')}
      </p>
      <div className="page-feedback__buttons" aria-describedby={`feedback-q-${pagePath}`}>
        <button
          type="button"
          className="page-feedback__btn"
          onClick={() => void handleFeedback(true)}
          disabled={status === 'submitting'}
          aria-label={t('feedback.yes_aria')}
        >
          {status === 'submitting' ? (
            <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <ThumbsUp size={16} aria-hidden="true" />
          )}
          {t('feedback.yes')}
        </button>
        <button
          type="button"
          className="page-feedback__btn"
          onClick={() => void handleFeedback(false)}
          disabled={status === 'submitting'}
          aria-label={t('feedback.no_aria')}
        >
          {status === 'submitting' ? (
            <Loader2 size={16} aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <ThumbsDown size={16} aria-hidden="true" />
          )}
          {t('feedback.no')}
        </button>
      </div>
      {status === 'error' && (
        <p className="page-feedback__error" role="alert">
          {t('feedback.error')}
        </p>
      )}
    </div>
  );
}
