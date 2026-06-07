/**
 * VolunteerOnboard — real volunteer registration wizard.
 *
 * Replaces the previous alert("coming soon") stub. Persists a real row into
 * social_support.volunteers (status='pending') via registerVolunteer(). On
 * failure it surfaces an honest error and keeps the user's input; it never
 * shows a fabricated success.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Check, CheckCircle, Send, Loader2, ShieldCheck } from 'lucide-react';
import {
  REQUEST_TYPES,
  registerVolunteer,
  fetchMyVolunteerProfile,
  getSocialErrorMessage,
  type VolunteerApplication,
} from '../socialApi';
import '../social.css';

interface Props {
  onBack: () => void;
}

type Screen = 'form' | 'submitting' | 'success' | 'already';

const LANGUAGE_OPTIONS = ['uz', 'ru', 'en', 'kaa'] as const;
const LANGUAGE_LABELS: Record<string, string> = {
  uz: "O'zbek", ru: 'Русский', en: 'English', kaa: 'Qaraqalpaq',
};

export function VolunteerOnboard({ onBack }: Props) {
  const { t } = useTranslation('social');
  const [screen, setScreen] = useState<Screen>('form');
  const [step, setStep] = useState(1);
  const [existingStatus, setExistingStatus] = useState<string | null>(null);

  const [form, setForm] = useState<VolunteerApplication>({
    full_name: '',
    occupation: '',
    skills: [],
    region: '',
    district: '',
    has_vehicle: false,
    vehicle_type: '',
    languages: ['uz'],
    motivation: '',
  });

  // If the user already has a volunteer profile, show its status instead of a new form.
  useEffect(() => {
    let active = true;
    fetchMyVolunteerProfile()
      .then((profile) => {
        if (active && profile) {
          setExistingStatus(profile.status);
          setScreen('already');
        }
      })
      .catch((err) => {
        // Non-fatal: just allow the form. Log for diagnostics.
        console.error('fetchMyVolunteerProfile failed:', getSocialErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback(
    <K extends keyof VolunteerApplication>(key: K, value: VolunteerApplication[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleSkill = useCallback((skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  }, []);

  const toggleLanguage = useCallback((lang: string) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  }, []);

  const validateStep = useCallback(
    (s: number): string | null => {
      if (s === 1) {
        if (form.full_name.trim().length < 2) return t('onboard.validation_name');
        if (form.region.trim().length < 2 || form.district.trim().length < 2) {
          return t('onboard.validation_region');
        }
      }
      if (s === 2 && form.skills.length === 0) return t('onboard.validation_skills');
      return null;
    },
    [form, t]
  );

  const handleNext = useCallback(() => {
    const err = validateStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    if (step < 3) setStep(step + 1);
  }, [step, validateStep]);

  const handleSubmit = useCallback(async () => {
    for (const s of [1, 2]) {
      const err = validateStep(s);
      if (err) {
        toast.error(err);
        setStep(s);
        return;
      }
    }

    setScreen('submitting');
    try {
      await registerVolunteer({
        ...form,
        full_name: form.full_name.trim(),
        occupation: form.occupation?.trim() || null,
        region: form.region.trim(),
        district: form.district.trim(),
        vehicle_type: form.has_vehicle ? form.vehicle_type?.trim() || null : null,
        motivation: form.motivation?.trim() || null,
      });
      setScreen('success');
    } catch (err) {
      const msg = getSocialErrorMessage(err);
      console.error('registerVolunteer failed:', msg);
      toast.error(t('onboard.submit_error'));
      setScreen('form'); // keep the user's input; honest failure
    }
  }, [form, t, validateStep]);

  /* ── Already a volunteer ── */
  if (screen === 'already') {
    return (
      <div className="soc-confirm">
        <div className="soc-confirm__icon"><ShieldCheck aria-hidden="true" /></div>
        <h2 className="soc-confirm__title">{t('onboard.already_title')}</h2>
        <p className="soc-confirm__desc">
          {t('onboard.already_desc', { status: existingStatus ?? '' })}
        </p>
        <button type="button" className="soc-btn soc-btn--secondary" onClick={onBack}>
          <ArrowLeft style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('common.back')}
        </button>
      </div>
    );
  }

  /* ── Submitting ── */
  if (screen === 'submitting') {
    return (
      <div className="soc-matching" aria-live="polite">
        <div className="soc-matching__anim"><Loader2 aria-hidden="true" /></div>
        <h2 className="soc-matching__title">{t('onboard.submitting')}</h2>
      </div>
    );
  }

  /* ── Success ── */
  if (screen === 'success') {
    return (
      <div className="soc-confirm" aria-live="polite">
        <div className="soc-confirm__icon"><CheckCircle aria-hidden="true" /></div>
        <h2 className="soc-confirm__title">{t('onboard.success_title')}</h2>
        <p className="soc-confirm__desc">{t('onboard.success_desc')}</p>
        <button type="button" className="soc-btn soc-btn--primary" onClick={onBack}>
          <ArrowLeft style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('common.back_to_hub')}
        </button>
      </div>
    );
  }

  /* ── Form ── */
  const STEPS = [t('onboard.steps.about'), t('onboard.steps.skills'), t('onboard.steps.review')];

  return (
    <div className="soc-form">
      <div className="soc-types__header" style={{ marginBottom: '0.5rem' }}>
        <button
          type="button"
          className="soc-types__back"
          onClick={step === 1 ? onBack : () => setStep(step - 1)}
          aria-label={t('common.back')}
        >
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <div>
          <h2 className="soc-types__title">{t('onboard.title')}</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: 2 }}>{t('onboard.subtitle')}</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="soc-form__step-indicator">
        {STEPS.map((label, i) => {
          const num = i + 1;
          return (
            <div key={label} style={{ display: 'contents' }}>
              <div
                className={`soc-form__step ${
                  step > num ? 'soc-form__step--done' : step === num ? 'soc-form__step--active' : 'soc-form__step--pending'
                }`}
              >
                {step > num ? <Check style={{ width: 14, height: 14 }} aria-hidden="true" /> : num}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`soc-form__step-line ${step > num ? 'soc-form__step-line--done' : ''}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: About */}
      {step === 1 && (
        <div>
          <div className="soc-field">
            <label className="soc-field__label" htmlFor="vol-name">{t('onboard.name_label')} *</label>
            <input id="vol-name" className="soc-field__input" maxLength={120}
              placeholder={t('onboard.name_placeholder')}
              value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
          </div>
          <div className="soc-field">
            <label className="soc-field__label" htmlFor="vol-occ">{t('onboard.occupation_label')}</label>
            <input id="vol-occ" className="soc-field__input" maxLength={120}
              placeholder={t('onboard.occupation_placeholder')}
              value={form.occupation ?? ''} onChange={(e) => update('occupation', e.target.value)} />
          </div>
          <div className="soc-field">
            <label className="soc-field__label" htmlFor="vol-region">{t('onboard.region_label')} *</label>
            <input id="vol-region" className="soc-field__input" maxLength={80}
              placeholder={t('onboard.region_placeholder')}
              value={form.region} onChange={(e) => update('region', e.target.value)} />
          </div>
          <div className="soc-field">
            <label className="soc-field__label" htmlFor="vol-district">{t('onboard.district_label')} *</label>
            <input id="vol-district" className="soc-field__input" maxLength={80}
              placeholder={t('onboard.district_placeholder')}
              value={form.district} onChange={(e) => update('district', e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '0.75rem' }}>
            <input type="checkbox" checked={form.has_vehicle}
              onChange={(e) => update('has_vehicle', e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('onboard.vehicle_label')} />
            <span>
              <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('onboard.vehicle_label')}</span>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('onboard.vehicle_desc')}</span>
            </span>
          </label>
          {form.has_vehicle && (
            <div className="soc-field">
              <label className="soc-field__label" htmlFor="vol-vtype">{t('onboard.vehicle_type_label')}</label>
              <input id="vol-vtype" className="soc-field__input" maxLength={60}
                placeholder={t('onboard.vehicle_type_placeholder')}
                value={form.vehicle_type ?? ''} onChange={(e) => update('vehicle_type', e.target.value)} />
            </div>
          )}
          <div className="soc-field">
            <span className="soc-field__label">{t('onboard.languages_label')}</span>
            <div className="soc-radio-group" role="group" aria-label={t('onboard.languages_label')}>
              {LANGUAGE_OPTIONS.map((lang) => {
                const on = form.languages.includes(lang);
                return (
                  <button key={lang} type="button"
                    className={`soc-radio-item ${on ? 'soc-radio-item--selected' : ''}`}
                    aria-pressed={on} onClick={() => toggleLanguage(lang)}>
                    {LANGUAGE_LABELS[lang]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Skills */}
      {step === 2 && (
        <div>
          <h3 className="soc-form__title">{t('onboard.skills_label')}</h3>
          <p className="soc-form__subtitle">{t('onboard.skills_hint')}</p>
          <div className="soc-types__grid" role="group" aria-label={t('onboard.skills_label')}>
            {REQUEST_TYPES.map((rt) => {
              const on = form.skills.includes(rt.value);
              return (
                <button key={rt.value} type="button"
                  className={`soc-card-button soc-type-card ${on ? 'soc-type-card--selected' : ''}`}
                  aria-pressed={on} onClick={() => toggleSkill(rt.value)}>
                  <span className="soc-type-card__emoji" aria-hidden="true">{rt.emoji}</span>
                  <span className="soc-type-card__label">{t(`types.${rt.value}.label`)}</span>
                </button>
              );
            })}
          </div>
          <div className="soc-field" style={{ marginTop: '1.25rem' }}>
            <label className="soc-field__label" htmlFor="vol-motiv">{t('onboard.motivation_label')}</label>
            <textarea id="vol-motiv" className="soc-field__textarea" maxLength={500} rows={3}
              placeholder={t('onboard.motivation_placeholder')}
              value={form.motivation ?? ''} onChange={(e) => update('motivation', e.target.value)} />
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div>
          <h3 className="soc-form__title">{t('onboard.review_title')}</h3>
          <div className="soc-confirm__detail">
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('onboard.review_name')}</span>
              <span className="soc-confirm__detail-value">{form.full_name}</span>
            </div>
            {form.occupation && (
              <div className="soc-confirm__detail-row">
                <span className="soc-confirm__detail-label">{t('onboard.review_occupation')}</span>
                <span className="soc-confirm__detail-value">{form.occupation}</span>
              </div>
            )}
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('onboard.review_region')}</span>
              <span className="soc-confirm__detail-value">{form.district}, {form.region}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('onboard.review_vehicle')}</span>
              <span className="soc-confirm__detail-value">
                {form.has_vehicle ? (form.vehicle_type || t('common.yes')) : t('common.no')}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('onboard.review_languages')}</span>
              <span className="soc-confirm__detail-value">
                {form.languages.map((l) => LANGUAGE_LABELS[l] ?? l).join(', ')}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('onboard.review_skills')}</span>
              <span className="soc-confirm__detail-value">
                {form.skills.map((s) => t(`types.${s}.label`)).join(', ')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="soc-form__actions">
        <button type="button" className="soc-btn soc-btn--secondary" onClick={step === 1 ? onBack : () => setStep(step - 1)}>
          {t('common.back')}
        </button>
        {step < 3 ? (
          <button type="button" className="soc-btn soc-btn--primary" onClick={handleNext} style={{ flex: 1 }}>
            {t('common.next')}
          </button>
        ) : (
          <button type="button" className="soc-btn soc-btn--primary" onClick={handleSubmit} style={{ flex: 1 }}>
            <Send style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('onboard.submit')}
          </button>
        )}
      </div>
    </div>
  );
}
