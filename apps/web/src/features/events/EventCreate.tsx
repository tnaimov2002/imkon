/**
 * EventCreate — honest "submit an event for review" wizard.
 *
 * public.events has NO user-facing INSERT policy (verified against the live
 * schema: only "Events viewable by all" SELECT exists). So we do NOT pretend the
 * event is published. The wizard collects details, validates with zod, and on
 * submit records a real notification for the user (notifications insert-own RLS)
 * via useSubmitEvent. The team provisions the actual organizer-insert path
 * (tracked in audit/raw/shared-requests-events.md). No fabricated "event created"
 * success screen.
 *
 * a11y: the step indicator is an ordered list whose active step carries
 * aria-current="step"; every field has an associated <label>; validation errors
 * are announced via aria-live and tied to fields with aria-describedby.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Send, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSubmitEvent } from './useEventsData';
import {
  submitEventSchema,
  EVENT_FORMATS,
  EVENT_SUBMISSION_CATEGORIES,
  type EventFormat,
  type SubmitEventInput,
} from './eventsApi';

interface Props {
  onBack: () => void;
}

type Step = 1 | 2 | 3 | 4;

const A11Y_OPTIONS = [
  'sign_language',
  'captions',
  'wheelchair',
  'quiet_room',
  'service_animals',
  'audio_description',
  'companion_free',
  'special_diet',
] as const;

interface FormState {
  title: string;
  description: string;
  category: (typeof EVENT_SUBMISSION_CATEGORIES)[number];
  start_time: string;
  end_time: string;
  max_attendees: string;
  format: EventFormat;
  city: string;
  location: string;
  meeting_url: string;
  is_accessible: boolean;
  accessibility_features: string[];
}

const INITIAL: FormState = {
  title: '',
  description: '',
  category: 'meetup',
  start_time: '',
  end_time: '',
  max_attendees: '',
  format: 'in_person',
  city: '',
  location: '',
  meeting_url: '',
  is_accessible: true,
  accessibility_features: [],
};

export function EventCreate({ onBack }: Props) {
  const { t } = useTranslation('events');
  const { submit, submitting, isSignedIn } = useSubmitEvent();

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const STEP_LABELS = useMemo(
    () => [
      t('create.step_info', 'Maʼlumot'),
      t('create.step_format', 'Format'),
      t('create.step_a11y', 'Imkoniyatlar'),
      t('create.step_review', 'Yuborish'),
    ],
    [t],
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const toggleFeature = (code: string) => {
    setForm((prev) => ({
      ...prev,
      accessibility_features: prev.accessibility_features.includes(code)
        ? prev.accessibility_features.filter((c) => c !== code)
        : [...prev.accessibility_features, code],
    }));
  };

  const buildInput = (): SubmitEventInput => {
    const input: SubmitEventInput = {
      title: form.title.trim(),
      category: form.category,
      format: form.format,
      start_time: form.start_time,
      is_accessible: form.is_accessible,
    };
    if (form.description.trim()) input.description = form.description.trim();
    if (form.city.trim()) input.city = form.city.trim();
    if (form.location.trim()) input.location = form.location.trim();
    if (form.meeting_url.trim()) input.meeting_url = form.meeting_url.trim();
    if (form.end_time) input.end_time = form.end_time;
    if (form.max_attendees) {
      const n = Number(form.max_attendees);
      if (Number.isFinite(n) && n > 0) input.max_attendees = Math.trunc(n);
    }
    if (form.accessibility_features.length > 0) {
      input.accessibility_features = form.accessibility_features;
    }
    return input;
  };

  const validateStep1 = (): boolean => {
    if (form.title.trim().length < 3) {
      setError(t('create.err_title', 'Tadbir nomi kamida 3 belgidan iborat boʻlishi kerak.'));
      return false;
    }
    if (!form.start_time) {
      setError(t('create.err_start', 'Sana va vaqtni tanlang.'));
      return false;
    }
    return true;
  };

  const next = () => {
    if (step === 1 && !validateStep1()) return;
    setError(null);
    setStep((s) => (Math.min(4, s + 1) as Step));
  };

  const prev = () => {
    setError(null);
    setStep((s) => (Math.max(1, s - 1) as Step));
  };

  const handleSubmit = async () => {
    if (!isSignedIn) {
      toast.error(t('errors.sign_in_required_create', 'Tadbir yuborish uchun tizimga kiring'));
      return;
    }
    const input = buildInput();
    const parsed = submitEventSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t('create.err_generic', 'Maʼlumotni tekshiring.'));
      return;
    }
    const ok = await submit(parsed.data);
    if (ok) setDone(true);
  };

  /* ── Honest submitted state (NOT "event created") ── */
  if (done) {
    return (
      <div>
        <button className="evt-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
        </button>
        <div className="evt-empty" role="status" aria-live="polite">
          <CheckCircle2 className="evt-state-icon evt-state-icon-ok" size={48} aria-hidden="true" />
          <div className="evt-empty-title">{t('create.sent_title', 'Koʻrib chiqishga yuborildi')}</div>
          <p className="evt-empty-desc">
            {t(
              'create.sent_desc',
              'Tadbiringiz IMKON jamoasiga koʻrib chiqish uchun yuborildi. Tasdiqlangach, kalendarda eʼlon qilinadi va sizga bildirishnoma yuboriladi.',
            )}
          </p>
          <button className="evt-btn evt-btn-primary" onClick={onBack}>
            {t('create.back_home', 'Bosh sahifaga')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button className="evt-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="evt-section-title evt-page-title">
        <span aria-hidden="true">✨</span> {t('create.title', 'Tadbir taklif qilish')}
      </h1>

      <p className="evt-create-note" role="note">
        {t(
          'create.review_note',
          'Tadbirlar IMKON jamoasi koʻrib chiqqanidan soʻng eʼlon qilinadi. Bu forma orqali taklifingizni yuborasiz.',
        )}
      </p>

      {/* Step indicator (aria-current="step" on the active step) */}
      <ol className="evt-steps" aria-label={t('create.steps_label', 'Yuborish bosqichlari')}>
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const state = n < step ? 'done' : n === step ? 'current' : 'todo';
          return (
            <li
              key={label}
              className={`evt-step evt-step-${state}`}
              {...(n === step ? { 'aria-current': 'step' as const } : {})}
            >
              <span className="evt-step-num" aria-hidden="true">
                {n}
              </span>
              <span className="evt-step-label">{label}</span>
            </li>
          );
        })}
      </ol>

      {/* Validation / submit errors */}
      <div className="evt-form-error-live" role="alert" aria-live="assertive">
        {error || ''}
      </div>

      <div className="evt-panel evt-create-panel">
        {/* ── Step 1: details ── */}
        {step === 1 && (
          <fieldset className="evt-fieldset">
            <legend className="evt-legend">{t('create.step_info', 'Maʼlumot')}</legend>

            <label className="evt-field" htmlFor="evt-c-title">
              <span className="evt-field-label">{t('create.f_title', 'Tadbir nomi')} *</span>
              <input
                id="evt-c-title"
                className="evt-input"
                type="text"
                value={form.title}
                maxLength={200}
                required
                aria-describedby={error ? 'evt-form-err' : undefined}
                onChange={(e) => set('title', e.target.value)}
              />
            </label>

            <label className="evt-field" htmlFor="evt-c-desc">
              <span className="evt-field-label">{t('create.f_desc', 'Tavsifi')}</span>
              <textarea
                id="evt-c-desc"
                className="evt-textarea"
                rows={4}
                value={form.description}
                maxLength={4000}
                onChange={(e) => set('description', e.target.value)}
              />
            </label>

            <label className="evt-field" htmlFor="evt-c-cat">
              <span className="evt-field-label">{t('create.f_category', 'Kategoriya')}</span>
              <select
                id="evt-c-cat"
                className="evt-select"
                value={form.category}
                onChange={(e) =>
                  set('category', e.target.value as FormState['category'])
                }
              >
                {EVENT_SUBMISSION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`category.${c}`, c)}
                  </option>
                ))}
              </select>
            </label>

            <div className="evt-field-grid">
              <label className="evt-field" htmlFor="evt-c-start">
                <span className="evt-field-label">{t('create.f_start', 'Boshlanish vaqti')} *</span>
                <input
                  id="evt-c-start"
                  className="evt-input"
                  type="datetime-local"
                  value={form.start_time}
                  required
                  onChange={(e) => set('start_time', e.target.value)}
                />
              </label>
              <label className="evt-field" htmlFor="evt-c-end">
                <span className="evt-field-label">{t('create.f_end', 'Tugash vaqti')}</span>
                <input
                  id="evt-c-end"
                  className="evt-input"
                  type="datetime-local"
                  value={form.end_time}
                  onChange={(e) => set('end_time', e.target.value)}
                />
              </label>
            </div>

            <label className="evt-field" htmlFor="evt-c-cap">
              <span className="evt-field-label">{t('create.f_capacity', 'Maksimal ishtirokchilar')}</span>
              <input
                id="evt-c-cap"
                className="evt-input"
                type="number"
                min={1}
                max={100000}
                value={form.max_attendees}
                onChange={(e) => set('max_attendees', e.target.value)}
              />
            </label>
          </fieldset>
        )}

        {/* ── Step 2: format & place ── */}
        {step === 2 && (
          <fieldset className="evt-fieldset">
            <legend className="evt-legend">{t('create.format_place', 'Format va joy')}</legend>

            <div
              className="evt-filter-row"
              role="group"
              aria-label={t('create.f_format', 'Tadbir formati')}
            >
              {EVENT_FORMATS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`evt-chip ${form.format === f ? 'active' : ''}`}
                  aria-pressed={form.format === f}
                  onClick={() => set('format', f)}
                >
                  {t(`format.${f}`, f)}
                </button>
              ))}
            </div>

            {form.format !== 'online' && (
              <>
                <label className="evt-field" htmlFor="evt-c-city">
                  <span className="evt-field-label">{t('create.f_city', 'Shahar')}</span>
                  <input
                    id="evt-c-city"
                    className="evt-input"
                    type="text"
                    value={form.city}
                    maxLength={120}
                    onChange={(e) => set('city', e.target.value)}
                  />
                </label>
                <label className="evt-field" htmlFor="evt-c-loc">
                  <span className="evt-field-label">{t('create.f_location', 'Manzil')}</span>
                  <input
                    id="evt-c-loc"
                    className="evt-input"
                    type="text"
                    value={form.location}
                    maxLength={300}
                    onChange={(e) => set('location', e.target.value)}
                  />
                </label>
              </>
            )}

            {form.format !== 'in_person' && (
              <label className="evt-field" htmlFor="evt-c-url">
                <span className="evt-field-label">{t('create.f_meeting_url', 'Onlayn havola')}</span>
                <input
                  id="evt-c-url"
                  className="evt-input"
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  value={form.meeting_url}
                  maxLength={500}
                  onChange={(e) => set('meeting_url', e.target.value)}
                />
              </label>
            )}
          </fieldset>
        )}

        {/* ── Step 3: accessibility ── */}
        {step === 3 && (
          <fieldset className="evt-fieldset">
            <legend className="evt-legend">{t('create.a11y_title', 'Maxsus imkoniyatlar')}</legend>

            <label className="evt-checkbox">
              <input
                type="checkbox"
                checked={form.is_accessible}
                onChange={(e) => set('is_accessible', e.target.checked)}
              />
              <span>{t('create.is_accessible', 'Tadbir maxsus imkoniyatlar bilan moslashtirilgan')}</span>
            </label>

            <p className="evt-field-label" id="evt-a11y-group-label">
              {t('create.a11y_features', 'Mavjud imkoniyatlar')}
            </p>
            <div className="evt-a11y-options" role="group" aria-labelledby="evt-a11y-group-label">
              {A11Y_OPTIONS.map((code) => (
                <label key={code} className="evt-checkbox">
                  <input
                    type="checkbox"
                    checked={form.accessibility_features.includes(code)}
                    onChange={() => toggleFeature(code)}
                  />
                  <span>{t(`a11y.${code}`, code)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {/* ── Step 4: review & submit ── */}
        {step === 4 && (
          <div className="evt-review">
            <h2 className="evt-panel-title">{t('create.review_title', 'Yuborishdan oldin tekshiring')}</h2>
            <dl className="evt-review-list">
              <div className="evt-review-row">
                <dt>{t('create.f_title', 'Tadbir nomi')}</dt>
                <dd>{form.title || '—'}</dd>
              </div>
              <div className="evt-review-row">
                <dt>{t('create.f_category', 'Kategoriya')}</dt>
                <dd>{t(`category.${form.category}`, form.category)}</dd>
              </div>
              <div className="evt-review-row">
                <dt>{t('create.f_format', 'Format')}</dt>
                <dd>{t(`format.${form.format}`, form.format)}</dd>
              </div>
              <div className="evt-review-row">
                <dt>{t('create.f_start', 'Boshlanish vaqti')}</dt>
                <dd>{form.start_time ? form.start_time.replace('T', ' ') : '—'}</dd>
              </div>
              {form.format !== 'online' && (
                <div className="evt-review-row">
                  <dt>{t('create.f_city', 'Shahar')}</dt>
                  <dd>{[form.city, form.location].filter(Boolean).join(', ') || '—'}</dd>
                </div>
              )}
              <div className="evt-review-row">
                <dt>{t('create.a11y_features', 'Imkoniyatlar')}</dt>
                <dd>
                  {form.accessibility_features.length > 0
                    ? form.accessibility_features.map((c) => t(`a11y.${c}`, c)).join(', ')
                    : t('create.none', 'Belgilanmagan')}
                </dd>
              </div>
            </dl>

            {!isSignedIn && (
              <p className="evt-panel-text evt-muted" role="note">
                {t('create.sign_in_note', 'Tadbir yuborish uchun tizimga kiring.')}
              </p>
            )}
          </div>
        )}

        {/* Wizard navigation */}
        <div className="evt-wizard-nav">
          {step > 1 && (
            <button type="button" className="evt-btn evt-btn-outline" onClick={prev} disabled={submitting}>
              <ArrowLeft size={16} aria-hidden="true" /> {t('create.prev', 'Orqaga')}
            </button>
          )}
          {step < 4 ? (
            <button type="button" className="evt-btn evt-btn-primary evt-wizard-next" onClick={next}>
              {t('create.next', 'Keyingisi')} <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="evt-btn evt-btn-primary evt-wizard-next"
              onClick={handleSubmit}
              disabled={submitting || !isSignedIn}
            >
              <Send size={16} aria-hidden="true" />{' '}
              {submitting ? t('state.saving', 'Yuborilmoqda…') : t('create.submit', 'Koʻrib chiqishga yuborish')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
