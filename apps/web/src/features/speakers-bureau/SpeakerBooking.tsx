import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Send, CheckCircle2, Loader2, Wallet } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSpeaker } from './useSpeakersData';
import {
  createBooking,
  computeQuote,
  SPEAKER_FORMATS,
  type CreateBookingPayload,
} from './speakersApi';
import { feePolicyLabel, formatLabel } from './speakerLabels';
import { SpeakerListSkeleton, SpeakerErrorState, SpeakerEmptyState } from './SpeakerStates';

interface Props {
  speakerId: string | null;
  onBack: () => void;
}

const STEP_KEYS = ['event', 'topic', 'review'] as const;

export function SpeakerBooking({ speakerId, onBack }: Props) {
  const { t } = useTranslation('speakers-bureau');
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { data: speaker, loading, error, refetch } = useSpeaker(speakerId);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [organization, setOrganization] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [topicSelect, setTopicSelect] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [format, setFormat] = useState<string>('online');
  const [message, setMessage] = useState('');

  // Resolve the effective topic: a picked topic, or the free-text custom value.
  const isCustomTopic = topicSelect === '__custom__';
  const effectiveTopic = isCustomTopic ? customTopic : topicSelect;

  const step1Valid = true; // org/date optional
  const step2Valid =
    effectiveTopic.trim().length >= 2 && SPEAKER_FORMATS.includes(format as never);

  async function handleSubmit() {
    if (!userId) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (!speaker) return;
    setSubmitting(true);
    const payload: CreateBookingPayload = {
      speaker_id: speaker.id,
      requester_id: userId,
      topic: effectiveTopic.trim(),
      format: format as CreateBookingPayload['format'],
      organization: organization.trim() || undefined,
      event_date: eventDate || undefined,
      message: message.trim() || undefined,
    };
    const res = await createBooking(payload);
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(
        res.error === 'invalid_date' ? t('booking.invalidDate') : t('booking.submitError'),
      );
      return;
    }
    setDone(true);
    toast.success(t('booking.submitted'));
  }

  const back = (
    <button className="spk-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  if (loading) {
    return (
      <div>
        {back}
        <SpeakerListSkeleton count={1} />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        {back}
        <SpeakerErrorState message={t('errors.loadFailed')} onRetry={refetch} />
      </div>
    );
  }
  if (!speaker) {
    return (
      <div>
        {back}
        <SpeakerEmptyState title={t('profile.notFound')} hint={t('profile.notFoundHint')} />
      </div>
    );
  }

  if (!userId) {
    return (
      <div>
        {back}
        <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>
          {t('booking.title')}
        </h1>
        <div className="spk-state" role="status">
          <p className="spk-state-title">{t('common.signInRequired')}</p>
        </div>
      </div>
    );
  }

  // Honest, computed fee statement — derived from the speaker's fee_policy.
  const quote = computeQuote(speaker.fee_policy);
  const quoteKey =
    quote.feeKey === 'quote_free' ? 'free' : quote.feeKey === 'quote_honorarium' ? 'honorarium' : 'paid';

  if (done) {
    return (
      <div>
        {back}
        <div className="spk-card" style={{ padding: '2rem 1.25rem', textAlign: 'center' }} role="status">
          <CheckCircle2 size={40} aria-hidden="true" style={{ color: '#15803d' }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.5rem' }}>
            {t('booking.sentTitle')}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#4b5563', maxWidth: 420, margin: '0.5rem auto 0' }}>
            {t('booking.sentBody', { name: speaker.full_name })}
          </p>
          <button className="spk-btn spk-btn-outline" style={{ marginTop: '1rem' }} onClick={onBack}>
            {t('common.home')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>
        {t('booking.titleFor', { name: speaker.full_name })}
      </h1>

      <ol className="spk-steps" aria-label={t('booking.progressLabel')}>
        {STEP_KEYS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} style={{ flex: 1 }}>
            <div className="spk-step-bar" style={{ background: i <= step ? '#2563eb' : '#e5e7eb' }} />
            <span style={{ fontSize: '0.62rem', color: i <= step ? '#1d4ed8' : '#6b7280', fontWeight: 600 }}>
              {t(`booking.step.${s}`)}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('booking.eventTitle')}</h2>
          <div className="spk-field">
            <label htmlFor="bk-org">{t('booking.organization')}</label>
            <input
              id="bk-org"
              className="spk-input"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              maxLength={200}
            />
          </div>
          <div className="spk-field">
            <label htmlFor="bk-date">{t('booking.eventDate')}</label>
            <input
              id="bk-date"
              type="date"
              className="spk-input"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>
          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" onClick={onBack}>
              {t('common.back')}
            </button>
            <button className="spk-btn spk-btn-primary" disabled={!step1Valid} onClick={() => setStep(1)}>
              {t('common.next')}
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('booking.topicTitle')}</h2>
          <div className="spk-field">
            <label htmlFor="bk-topic">{t('booking.topic')}</label>
            {speaker.topics.length > 0 ? (
              <select
                id="bk-topic"
                className="spk-input spk-select"
                value={topicSelect}
                onChange={(e) => setTopicSelect(e.target.value)}
              >
                <option value="">{t('booking.selectTopic')}</option>
                {speaker.topics.map((tp) => (
                  <option key={tp} value={tp}>
                    {tp}
                  </option>
                ))}
                <option value="__custom__">{t('booking.customTopic')}</option>
              </select>
            ) : (
              <input
                id="bk-topic"
                className="spk-input"
                value={customTopic}
                onChange={(e) => {
                  setTopicSelect('__custom__');
                  setCustomTopic(e.target.value);
                }}
                maxLength={200}
              />
            )}
          </div>
          {isCustomTopic && speaker.topics.length > 0 && (
            <div className="spk-field">
              <label htmlFor="bk-topic-custom">{t('booking.customTopicLabel')}</label>
              <input
                id="bk-topic-custom"
                className="spk-input"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                maxLength={200}
              />
            </div>
          )}
          <div className="spk-field">
            <label htmlFor="bk-format">{t('booking.format')}</label>
            <select
              id="bk-format"
              className="spk-input spk-select"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              {speaker.formats.length > 0
                ? speaker.formats.map((f) => (
                    <option key={f} value={f}>
                      {formatLabel(t, f)}
                    </option>
                  ))
                : SPEAKER_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {formatLabel(t, f)}
                    </option>
                  ))}
            </select>
          </div>
          <div className="spk-field">
            <label htmlFor="bk-msg">{t('booking.message')}</label>
            <textarea
              id="bk-msg"
              className="spk-input"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              placeholder={t('booking.messagePlaceholder')}
            />
          </div>
          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" onClick={() => setStep(0)}>
              {t('common.back')}
            </button>
            <button className="spk-btn spk-btn-primary" disabled={!step2Valid} onClick={() => setStep(2)}>
              {t('common.next')}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('booking.reviewTitle')}</h2>

          {/* Computed quote — honest, derived from fee_policy, never hardcoded. */}
          <div className="spk-quote" role="note">
            <div className="spk-quote-head">
              <Wallet size={16} aria-hidden="true" /> {feePolicyLabel(t, speaker.fee_policy)}
            </div>
            <p className="spk-quote-body">{t(`quote.${quoteKey}`)}</p>
          </div>

          <dl className="spk-detail-list" style={{ marginTop: '0.75rem' }}>
            <div className="spk-detail-row">
              <dt>{t('booking.speaker')}</dt>
              <dd>{speaker.full_name}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('booking.topic')}</dt>
              <dd>{effectiveTopic}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('booking.format')}</dt>
              <dd>{formatLabel(t, format)}</dd>
            </div>
            {organization && (
              <div className="spk-detail-row">
                <dt>{t('booking.organization')}</dt>
                <dd>{organization}</dd>
              </div>
            )}
            {eventDate && (
              <div className="spk-detail-row">
                <dt>{t('booking.eventDate')}</dt>
                <dd>{eventDate}</dd>
              </div>
            )}
          </dl>

          <p className="spk-fine-print">{t('booking.reviewDisclaimer')}</p>

          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" disabled={submitting} onClick={() => setStep(1)}>
              {t('common.back')}
            </button>
            <button className="spk-btn spk-btn-primary" disabled={submitting} onClick={handleSubmit}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spk-spin" aria-hidden="true" /> {t('booking.submitting')}
                </>
              ) : (
                <>
                  <Send size={16} aria-hidden="true" /> {t('booking.submit')}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
