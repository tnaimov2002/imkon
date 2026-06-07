import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Scale, Shield, Send } from 'lucide-react';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { submitLegalQuestion, getSocialErrorMessage } from '../socialApi';
import '../social.css';

const LEGAL_TOPICS = ['labor', 'benefits', 'education', 'transport', 'medical', 'housing', 'discrimination', 'family'] as const;
const TOPIC_EMOJI: Record<string, string> = {
  labor: '⚖️', benefits: '💰', education: '📚', transport: '🚌',
  medical: '🏥', housing: '🏠', discrimination: '🛡️', family: '👨‍👩‍👧',
};

const QUESTION_MIN = 20;
const QUESTION_MAX = 2000;

type Screen = 'topics' | 'form' | 'submitting' | 'success';

interface Props {
  onBack: () => void;
}

export function LegalAidPage({ onBack }: Props) {
  const { t } = useTranslation('social');
  const { session } = useAuth();
  const [screen, setScreen] = useState<Screen>('topics');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const topicLabel = selectedTopic ? t(`legal.topics.${selectedTopic}.label`) : '';
  const topicEmoji = selectedTopic ? TOPIC_EMOJI[selectedTopic] : '';

  const handleSubmit = useCallback(async () => {
    if (!selectedTopic || question.trim().length < QUESTION_MIN) return;
    if (!session?.user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setScreen('submitting');

    try {
      await submitLegalQuestion({ topic: topicLabel, question: question.trim() });
      setScreen('success');
    } catch (err) {
      // HONEST: never show success on failure. Keep the typed question and return to the form.
      console.error('submitLegalQuestion failed:', getSocialErrorMessage(err));
      toast.error(t('legal.submit_error'));
      setScreen('form');
    }
  }, [selectedTopic, question, session?.user?.id, topicLabel, t]);

  /* ── Success ── */
  if (screen === 'success') {
    return (
      <div className="soc-confirm" aria-live="polite">
        <div className="soc-confirm__icon"><CheckCircle aria-hidden="true" /></div>
        <h2 className="soc-confirm__title">{t('legal.success.title')}</h2>
        <p className="soc-confirm__desc" dangerouslySetInnerHTML={{ __html: t('legal.success.desc') }} />
        <div className="soc-confirm__detail">
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">{t('legal.success.topic')}</span>
            <span className="soc-confirm__detail-value"><span aria-hidden="true">{topicEmoji} </span>{topicLabel}</span>
          </div>
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">{t('legal.success.price')}</span>
            <span className="soc-confirm__detail-value" style={{ color: '#16a34a' }}>{t('common.free')} ✓</span>
          </div>
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">{t('legal.success.reply_time')}</span>
            <span className="soc-confirm__detail-value">{t('legal.success.reply_time_value')}</span>
          </div>
        </div>
        <div
          style={{ background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem', fontSize: '0.8125rem', color: '#3730a3', textAlign: 'left' }}
          dangerouslySetInnerHTML={{ __html: t('legal.success.note') }}
        />
        <button type="button" className="soc-btn soc-btn--secondary" onClick={onBack}>
          <ArrowLeft style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('common.back')}
        </button>
      </div>
    );
  }

  /* ── Submitting ── */
  if (screen === 'submitting') {
    return (
      <div className="soc-matching" aria-live="polite" aria-busy="true">
        <div className="soc-matching__anim"><Scale aria-hidden="true" /></div>
        <h2 className="soc-matching__title">{t('legal.submitting')}</h2>
        <p className="soc-matching__desc">{t('legal.submitting_desc')}</p>
      </div>
    );
  }

  /* ── Question form ── */
  if (screen === 'form') {
    return (
      <div className="soc-form">
        <div className="soc-types__header" style={{ marginBottom: '1.5rem' }}>
          <button type="button" className="soc-types__back" onClick={() => setScreen('topics')} aria-label={t('common.back')}>
            <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
          </button>
          <div>
            <h2 className="soc-types__title"><span aria-hidden="true">{topicEmoji} </span>{topicLabel}</h2>
            <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: 2 }}>{t('legal.form.subtitle')}</p>
          </div>
        </div>

        <div className="soc-field">
          <label className="soc-field__label" htmlFor="legal-q">{t('legal.form.question_label')} *</label>
          <textarea
            id="legal-q"
            className="soc-field__textarea"
            maxLength={QUESTION_MAX}
            placeholder={t('legal.form.question_placeholder')}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={6}
          />
          <div className="soc-field__char-count" style={{ color: question.trim().length < QUESTION_MIN ? '#f43f5e' : '#22c55e' }}>
            {t('legal.form.char_count', { count: question.length })}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
          <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('legal.form.anonymous_label')} />
          <span>
            <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('legal.form.anonymous_label')}</span>
            <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('legal.form.anonymous_desc')}</span>
          </span>
        </label>

        <div style={{ background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <Shield style={{ width: 20, height: 20, color: '#4f46e5', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <div style={{ fontSize: '0.8125rem', color: '#3730a3', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: t('legal.form.privacy') }} />
        </div>

        <div className="soc-form__actions">
          <button type="button" className="soc-btn soc-btn--secondary" onClick={() => setScreen('topics')}>{t('common.back')}</button>
          <button
            type="button"
            className="soc-btn soc-btn--indigo"
            onClick={handleSubmit}
            disabled={question.trim().length < QUESTION_MIN}
            style={{ flex: 1 }}
          >
            <Send style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('legal.form.submit')}
          </button>
        </div>
      </div>
    );
  }

  /* ── Topic selection ── */
  return (
    <div className="soc-types">
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <div>
          <h2 className="soc-types__title">{t('legal.title')}</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: 2 }}>{t('legal.subtitle')}</p>
        </div>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.25rem' }}>{t('legal.choose_topic')}</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
        {LEGAL_TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            className="soc-card-button soc-type-card"
            style={{ textAlign: 'left', padding: '1rem 1.25rem' }}
            onClick={() => { setSelectedTopic(topic); setScreen('form'); }}
          >
            <span style={{ fontSize: '1.5rem', marginBottom: '0.375rem', display: 'block' }} aria-hidden="true">{TOPIC_EMOJI[topic]}</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827', marginBottom: '0.25rem', display: 'block' }}>{t(`legal.topics.${topic}.label`)}</span>
            <span style={{ fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.4, display: 'block' }}>{t(`legal.topics.${topic}.desc`)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
