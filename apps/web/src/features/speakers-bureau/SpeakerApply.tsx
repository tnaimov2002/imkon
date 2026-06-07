import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Clock, CheckCircle2, Upload, Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  becomeSpeaker,
  uploadSpeakerVideo,
  FEE_POLICIES,
  SPEAKER_FORMATS,
  SPEAKER_LANGUAGES,
  type BecomeSpeakerPayload,
} from './speakersApi';
import { feePolicyLabel, formatLabel, languageLabel } from './speakerLabels';
import { useMySpeaker } from './useSpeakersData';
import { SpeakerListSkeleton } from './SpeakerStates';

interface Props {
  onBack: () => void;
}

type FormState = {
  fullName: string;
  bio: string;
  topicsRaw: string;
  region: string;
  languages: string[];
  formats: string[];
  feePolicy: string;
  eligibility: boolean[];
};

const ELIGIBILITY_KEYS = ['e1', 'e2', 'e3', 'e4'] as const;
const STEP_KEYS = ['eligibility', 'profile', 'preferences', 'review'] as const;

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function SpeakerApply({ onBack }: Props) {
  const { t } = useTranslation('speakers-bureau');
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const { data: existing, loading: existingLoading, refetch } = useMySpeaker(userId);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoDone, setVideoDone] = useState(false);

  const [form, setForm] = useState<FormState>({
    fullName: '',
    bio: '',
    topicsRaw: '',
    region: '',
    languages: ['uz'],
    formats: ['online'],
    feePolicy: 'free',
    eligibility: [false, false, false, false],
  });

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const topics = useMemo(
    () =>
      form.topicsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [form.topicsRaw],
  );

  const allEligible = form.eligibility.every(Boolean);
  const step1Valid = form.fullName.trim().length >= 2 && form.bio.trim().length >= 1 && topics.length >= 1;
  const step2Valid = form.languages.length >= 1 && form.formats.length >= 1;

  async function handleSubmit() {
    if (!userId) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setSubmitting(true);
    const payload: BecomeSpeakerPayload = {
      user_id: userId,
      full_name: form.fullName.trim(),
      bio_uz: form.bio.trim(),
      topics,
      languages: form.languages as BecomeSpeakerPayload['languages'],
      formats: form.formats as BecomeSpeakerPayload['formats'],
      fee_policy: form.feePolicy as BecomeSpeakerPayload['fee_policy'],
      region: form.region.trim() || undefined,
    };
    const res = await becomeSpeaker(payload);
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('apply.submitError'));
      return;
    }
    setSubmittedId(res.data.id);
    toast.success(t('apply.submitted'));
    void refetch();

    // Optional intro video — uploaded after the row exists, feature-detected.
    if (video) {
      setVideoUploading(true);
      const up = await uploadSpeakerVideo(userId, video);
      setVideoUploading(false);
      if (up.error) {
        toast.error(t('apply.videoError'));
      } else {
        setVideoDone(true);
        toast.success(t('apply.videoUploaded'));
      }
    }
  }

  const back = (
    <button className="spk-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  if (!userId) {
    return (
      <div>
        {back}
        <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>
          {t('apply.title')}
        </h1>
        <div className="spk-state" role="status">
          <p className="spk-state-title">{t('common.signInRequired')}</p>
        </div>
      </div>
    );
  }

  if (existingLoading) {
    return (
      <div>
        {back}
        <SpeakerListSkeleton count={1} />
      </div>
    );
  }

  // Honest under-review / live states for a returning applicant.
  if (existing && !submittedId) {
    return (
      <div>
        {back}
        <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>
          {t('apply.title')}
        </h1>
        <div className="spk-card" style={{ padding: '1.5rem', textAlign: 'center' }} role="status">
          {existing.is_active ? (
            <>
              <CheckCircle2 size={36} aria-hidden="true" style={{ color: '#15803d' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.5rem' }}>
                {t('apply.liveTitle')}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#4b5563', maxWidth: 420, margin: '0.5rem auto 0' }}>
                {t('apply.liveBody')}
              </p>
            </>
          ) : (
            <>
              <Clock size={36} aria-hidden="true" style={{ color: '#b45309' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '0.5rem' }}>
                {t('apply.reviewTitle')}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#4b5563', maxWidth: 420, margin: '0.5rem auto 0' }}>
                {t('apply.reviewBody')}
              </p>
            </>
          )}
          <button className="spk-btn spk-btn-outline" style={{ marginTop: '1rem' }} onClick={onBack}>
            {t('common.home')}
          </button>
        </div>
      </div>
    );
  }

  // Confirmation after a fresh submission (honest under-review).
  if (submittedId) {
    return (
      <div>
        {back}
        <div className="spk-card" style={{ padding: '2rem 1.25rem', textAlign: 'center' }} role="status">
          <Clock size={40} aria-hidden="true" style={{ color: '#b45309' }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.5rem' }}>
            {t('apply.reviewTitle')}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#4b5563', maxWidth: 420, margin: '0.5rem auto 0' }}>
            {t('apply.reviewBody')}
          </p>
          {videoUploading && (
            <p className="spk-fine-print" aria-live="polite" style={{ justifyContent: 'center' }}>
              <Loader2 size={14} className="spk-spin" aria-hidden="true" /> {t('apply.videoUploading')}
            </p>
          )}
          {videoDone && (
            <p className="spk-fine-print" style={{ justifyContent: 'center', color: '#15803d' }}>
              <CheckCircle2 size={14} aria-hidden="true" /> {t('apply.videoUploaded')}
            </p>
          )}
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
        {t('apply.title')}
      </h1>

      {/* Progress */}
      <ol className="spk-steps" aria-label={t('apply.progressLabel')}>
        {STEP_KEYS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} style={{ flex: 1 }}>
            <div
              className="spk-step-bar"
              style={{ background: i <= step ? '#2563eb' : '#e5e7eb' }}
            />
            <span style={{ fontSize: '0.6rem', color: i <= step ? '#1d4ed8' : '#6b7280', fontWeight: 600 }}>
              {t(`apply.step.${s}`)}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('apply.eligibilityTitle')}</h2>
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="spk-sr-only">{t('apply.eligibilityTitle')}</legend>
            {ELIGIBILITY_KEYS.map((k, idx) => (
              <label key={k} className="spk-check-row">
                <input
                  type="checkbox"
                  checked={form.eligibility[idx]}
                  onChange={() =>
                    set(
                      'eligibility',
                      form.eligibility.map((v, i) => (i === idx ? !v : v)),
                    )
                  }
                />
                <span>{t(`apply.eligibility.${k}`)}</span>
              </label>
            ))}
          </fieldset>
          <button
            className="spk-btn spk-btn-primary"
            style={{ width: '100%', marginTop: '0.75rem' }}
            disabled={!allEligible}
            onClick={() => setStep(1)}
          >
            {t('common.next')}
          </button>
          {!allEligible && <p className="spk-fine-print">{t('apply.eligibilityHint')}</p>}
        </div>
      )}

      {step === 1 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('apply.profileTitle')}</h2>
          <div className="spk-field">
            <label htmlFor="spk-fullname">{t('apply.fullName')}</label>
            <input
              id="spk-fullname"
              className="spk-input"
              value={form.fullName}
              onChange={(e) => set('fullName', e.target.value)}
              maxLength={160}
              required
            />
          </div>
          <div className="spk-field">
            <label htmlFor="spk-bio">{t('apply.bio')}</label>
            <textarea
              id="spk-bio"
              className="spk-input"
              rows={4}
              value={form.bio}
              onChange={(e) => set('bio', e.target.value)}
              maxLength={2000}
              required
            />
          </div>
          <div className="spk-field">
            <label htmlFor="spk-topics">{t('apply.topics')}</label>
            <input
              id="spk-topics"
              className="spk-input"
              value={form.topicsRaw}
              onChange={(e) => set('topicsRaw', e.target.value)}
              placeholder={t('apply.topicsPlaceholder')}
              aria-describedby="spk-topics-hint"
            />
            <p id="spk-topics-hint" className="spk-fine-print">
              {t('apply.topicsHint')}
            </p>
          </div>
          <div className="spk-field">
            <label htmlFor="spk-region">{t('apply.region')}</label>
            <input
              id="spk-region"
              className="spk-input"
              value={form.region}
              onChange={(e) => set('region', e.target.value)}
              maxLength={120}
            />
          </div>
          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" onClick={() => setStep(0)}>
              {t('common.back')}
            </button>
            <button
              className="spk-btn spk-btn-primary"
              disabled={!step1Valid}
              onClick={() => setStep(2)}
            >
              {t('common.next')}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('apply.preferencesTitle')}</h2>

          <fieldset className="spk-fieldset">
            <legend>{t('apply.languages')}</legend>
            <div className="spk-chip-group">
              {SPEAKER_LANGUAGES.map((l) => (
                <label key={l} className={`spk-chip ${form.languages.includes(l) ? 'spk-chip--on' : ''}`}>
                  <input
                    type="checkbox"
                    className="spk-sr-only"
                    checked={form.languages.includes(l)}
                    onChange={() => set('languages', toggle(form.languages, l))}
                  />
                  {languageLabel(t, l)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="spk-fieldset">
            <legend>{t('apply.formats')}</legend>
            <div className="spk-chip-group">
              {SPEAKER_FORMATS.map((f) => (
                <label key={f} className={`spk-chip ${form.formats.includes(f) ? 'spk-chip--on' : ''}`}>
                  <input
                    type="checkbox"
                    className="spk-sr-only"
                    checked={form.formats.includes(f)}
                    onChange={() => set('formats', toggle(form.formats, f))}
                  />
                  {formatLabel(t, f)}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="spk-field">
            <label htmlFor="spk-fee">{t('apply.feePolicy')}</label>
            <select
              id="spk-fee"
              className="spk-input spk-select"
              value={form.feePolicy}
              onChange={(e) => set('feePolicy', e.target.value)}
            >
              {FEE_POLICIES.map((f) => (
                <option key={f} value={f}>
                  {feePolicyLabel(t, f)}
                </option>
              ))}
            </select>
            <p className="spk-fine-print">{t('apply.feeHint')}</p>
          </div>

          <div className="spk-field">
            <label htmlFor="spk-video">{t('apply.video')}</label>
            <input
              id="spk-video"
              type="file"
              accept="video/*"
              className="spk-input"
              onChange={(e) => setVideo(e.target.files?.[0] ?? null)}
              aria-describedby="spk-video-hint"
            />
            <p id="spk-video-hint" className="spk-fine-print">
              <Upload size={13} aria-hidden="true" /> {t('apply.videoHint')}
            </p>
          </div>

          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" onClick={() => setStep(1)}>
              {t('common.back')}
            </button>
            <button
              className="spk-btn spk-btn-primary"
              disabled={!step2Valid}
              onClick={() => setStep(3)}
            >
              {t('common.next')}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="spk-card" style={{ padding: '1.25rem' }}>
          <h2 className="spk-form-heading">{t('apply.reviewStepTitle')}</h2>
          <dl className="spk-detail-list">
            <div className="spk-detail-row">
              <dt>{t('apply.fullName')}</dt>
              <dd>{form.fullName}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('apply.topics')}</dt>
              <dd>{topics.join(', ')}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('apply.languages')}</dt>
              <dd>{form.languages.map((l) => languageLabel(t, l)).join(', ')}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('apply.formats')}</dt>
              <dd>{form.formats.map((f) => formatLabel(t, f)).join(', ')}</dd>
            </div>
            <div className="spk-detail-row">
              <dt>{t('apply.feePolicy')}</dt>
              <dd>{feePolicyLabel(t, form.feePolicy)}</dd>
            </div>
            {video && (
              <div className="spk-detail-row">
                <dt>{t('apply.video')}</dt>
                <dd>{video.name}</dd>
              </div>
            )}
          </dl>
          <p className="spk-fine-print">{t('apply.reviewDisclaimer')}</p>
          <div className="spk-wizard-nav">
            <button className="spk-btn spk-btn-outline" disabled={submitting} onClick={() => setStep(2)}>
              {t('common.back')}
            </button>
            <button className="spk-btn spk-btn-primary" disabled={submitting} onClick={handleSubmit}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spk-spin" aria-hidden="true" /> {t('apply.submitting')}
                </>
              ) : (
                t('apply.submit')
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
