import { useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FeedbackWidgetProps {
  pagePath: string;
}

export function FeedbackWidget({ pagePath }: FeedbackWidgetProps) {
  const { t } = useTranslation('pages');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleFeedback(isHelpful: boolean) {
    setIsLoading(true);
    try {
      // Use fetch to insert into content.page_feedback
      // The supabase-js client doesn't have types for custom schemas
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      if (supabaseUrl && supabaseKey) {
        await fetch(`${supabaseUrl}/rest/v1/page_feedback?schema=content`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({ page_path: pagePath, is_helpful: isHelpful }),
        });
      }
    } catch {
      // Silent fail — feedback is non-critical
    } finally {
      setSubmitted(true);
      setIsLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="page-feedback" role="status">
        <p className="page-feedback__thanks">
          ✓ {t('feedback.thanks', { defaultValue: "Fikr-mulohazangiz uchun rahmat!" })}
        </p>
      </div>
    );
  }

  return (
    <div className="page-feedback">
      <p className="page-feedback__question">
        {t('feedback.question', { defaultValue: "Bu sahifa foydali bo'ldimi?" })}
      </p>
      <div className="page-feedback__buttons">
        <button
          className="page-feedback__btn"
          onClick={() => handleFeedback(true)}
          disabled={isLoading}
          aria-label={t('feedback.yes', { defaultValue: "Ha, foydali" })}
        >
          <ThumbsUp size={16} aria-hidden="true" />
          {t('feedback.yes_short', { defaultValue: "Ha" })}
        </button>
        <button
          className="page-feedback__btn"
          onClick={() => handleFeedback(false)}
          disabled={isLoading}
          aria-label={t('feedback.no', { defaultValue: "Yoq, foydali emas" })}
        >
          <ThumbsDown size={16} aria-hidden="true" />
          {t('feedback.no_short', { defaultValue: "Yo'q" })}
        </button>
      </div>
    </div>
  );
}
