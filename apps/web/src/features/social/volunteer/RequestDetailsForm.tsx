import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Check } from 'lucide-react';
import { URGENCY_OPTIONS, LOCATION_TYPES, REQUEST_TYPES } from '../socialApi';
import '../social.css';

export interface RequestData {
  request_type: string;
  description: string;
  scheduled_for: string;
  is_flexible_timing: boolean;
  duration_estimate_minutes: number;
  urgency_level: string;
  location_type: string;
  location_address: string;
  helper_should_know: string;
  is_anonymous: boolean;
  require_background_check: boolean;
}

interface Props {
  requestType: string;
  onBack: () => void;
  onSubmit: (data: RequestData) => void;
}

const STEP_KEYS = ['description', 'time', 'place', 'safety', 'review'] as const;
const DURATION_OPTIONS = [30, 60, 120, 180, 480] as const;

const DESCRIPTION_MAX = 500;
const HELPER_MAX = 500;
const DESCRIPTION_MIN = 20;

export function RequestDetailsForm({ requestType, onBack, onSubmit }: Props) {
  const { t } = useTranslation('social');
  const [step, setStep] = useState(1);
  const typeInfo = REQUEST_TYPES.find((rt) => rt.value === requestType);
  const typeLabel = t(`types.${requestType}.label`, { defaultValue: requestType });

  const [data, setData] = useState<RequestData>({
    request_type: requestType,
    description: '',
    scheduled_for: '',
    is_flexible_timing: true,
    duration_estimate_minutes: 60,
    urgency_level: 'flexible',
    location_type: 'home',
    location_address: '',
    helper_should_know: '',
    is_anonymous: false,
    require_background_check: true,
  });

  const update = useCallback(<K extends keyof RequestData>(key: K, value: RequestData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const canNext = useCallback((): boolean => {
    if (step === 1) return data.description.trim().length >= DESCRIPTION_MIN;
    if (step === 3 && data.location_type !== 'online') {
      return data.location_address.trim().length > 0;
    }
    return true;
  }, [step, data]);

  const handleNext = useCallback(() => {
    if (step === 3 && data.location_type !== 'online' && data.location_address.trim().length === 0) {
      toast.error(t('request_form.step3.address_required'));
      return;
    }
    if (step < 5) setStep(step + 1);
    else onSubmit(data);
  }, [step, data, onSubmit, t]);

  return (
    <div className="soc-form">
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className="soc-types__back"
          onClick={step === 1 ? onBack : () => setStep(step - 1)}
          aria-label={t('common.back')}
        >
          <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
        </button>
        <h2 className="soc-types__title">
          <span aria-hidden="true">{typeInfo?.emoji} </span>
          {t('request_form.title', { type: typeLabel })}
        </h2>
      </div>

      {/* Step indicator */}
      <div className="soc-form__step-indicator">
        {STEP_KEYS.map((key, i) => {
          const num = i + 1;
          return (
            <div key={key} style={{ display: 'contents' }}>
              <div
                className={`soc-form__step ${
                  step > num ? 'soc-form__step--done' : step === num ? 'soc-form__step--active' : 'soc-form__step--pending'
                }`}
                aria-label={t(`request_form.steps.${key}`)}
              >
                {step > num ? <Check style={{ width: 14, height: 14 }} aria-hidden="true" /> : num}
              </div>
              {i < STEP_KEYS.length - 1 && (
                <div className={`soc-form__step-line ${step > num ? 'soc-form__step-line--done' : ''}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Description */}
      {step === 1 && (
        <div>
          <h3 className="soc-form__title">{t('request_form.step1.title')}</h3>
          <p className="soc-form__subtitle">{t('request_form.step1.subtitle')}</p>

          <div className="soc-field">
            <label className="soc-field__label" htmlFor="req-desc">{t('request_form.step1.description_label')} *</label>
            <textarea
              id="req-desc"
              className="soc-field__textarea"
              maxLength={DESCRIPTION_MAX}
              placeholder={t('request_form.step1.description_placeholder')}
              value={data.description}
              onChange={(e) => update('description', e.target.value)}
              rows={5}
            />
            <div className="soc-field__char-count" style={{ color: data.description.length < DESCRIPTION_MIN ? '#f43f5e' : '#22c55e' }}>
              {t('request_form.step1.char_count', { count: data.description.length })}
            </div>
          </div>

          <div className="soc-field">
            <label className="soc-field__label" htmlFor="req-helper">{t('request_form.step1.helper_label')} ({t('common.optional')})</label>
            <textarea
              id="req-helper"
              className="soc-field__textarea"
              maxLength={HELPER_MAX}
              placeholder={t('request_form.step1.helper_placeholder')}
              value={data.helper_should_know}
              onChange={(e) => update('helper_should_know', e.target.value)}
              rows={2}
            />
          </div>
        </div>
      )}

      {/* Step 2: Time */}
      {step === 2 && (
        <div>
          <h3 className="soc-form__title">{t('request_form.step2.title')}</h3>
          <p className="soc-form__subtitle">{t('request_form.step2.subtitle')}</p>

          <div className="soc-field">
            <span className="soc-field__label">{t('request_form.step2.urgency_label')}</span>
            <div className="soc-radio-group" role="radiogroup" aria-label={t('request_form.step2.urgency_label')}>
              {URGENCY_OPTIONS.map((u) => (
                <button
                  key={u.value}
                  type="button"
                  role="radio"
                  aria-checked={data.urgency_level === u.value}
                  className={`soc-radio-item ${data.urgency_level === u.value ? 'soc-radio-item--selected' : ''}`}
                  onClick={() => update('urgency_level', u.value)}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: u.color, display: 'inline-block', marginRight: 6 }} aria-hidden="true" />
                  {t(`urgency.${u.value}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="soc-field">
            <span className="soc-field__label">{t('request_form.step2.timing_label')}</span>
            <div className="soc-radio-group" role="radiogroup" aria-label={t('request_form.step2.timing_label')}>
              <button
                type="button" role="radio" aria-checked={!data.is_flexible_timing}
                className={`soc-radio-item ${!data.is_flexible_timing ? 'soc-radio-item--selected' : ''}`}
                onClick={() => update('is_flexible_timing', false)}
              >
                📅 {t('request_form.step2.exact_time')}
              </button>
              <button
                type="button" role="radio" aria-checked={data.is_flexible_timing}
                className={`soc-radio-item ${data.is_flexible_timing ? 'soc-radio-item--selected' : ''}`}
                onClick={() => update('is_flexible_timing', true)}
              >
                🔄 {t('request_form.step2.flexible')}
              </button>
            </div>
          </div>

          {!data.is_flexible_timing && (
            <div className="soc-field">
              <label className="soc-field__label" htmlFor="req-when">{t('request_form.step2.datetime_label')}</label>
              <input
                id="req-when"
                type="datetime-local"
                className="soc-field__input"
                value={data.scheduled_for}
                onChange={(e) => update('scheduled_for', e.target.value)}
              />
            </div>
          )}

          <div className="soc-field">
            <span className="soc-field__label">{t('request_form.step2.duration_label')}</span>
            <div className="soc-radio-group" role="radiogroup" aria-label={t('request_form.step2.duration_label')}>
              {DURATION_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button" role="radio" aria-checked={data.duration_estimate_minutes === d}
                  className={`soc-radio-item ${data.duration_estimate_minutes === d ? 'soc-radio-item--selected' : ''}`}
                  onClick={() => update('duration_estimate_minutes', d)}
                >
                  {t(`duration.${d}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Location */}
      {step === 3 && (
        <div>
          <h3 className="soc-form__title">{t('request_form.step3.title')}</h3>
          <p className="soc-form__subtitle">{t('request_form.step3.subtitle')}</p>

          <div className="soc-field">
            <span className="soc-field__label">{t('request_form.step3.location_label')}</span>
            <div className="soc-radio-group" role="radiogroup" aria-label={t('request_form.step3.location_label')}>
              {LOCATION_TYPES.map((l) => (
                <button
                  key={l.value}
                  type="button" role="radio" aria-checked={data.location_type === l.value}
                  className={`soc-radio-item ${data.location_type === l.value ? 'soc-radio-item--selected' : ''}`}
                  onClick={() => update('location_type', l.value)}
                >
                  <span aria-hidden="true">{l.value === 'home' ? '🏠' : l.value === 'other' ? '📍' : '💻'} </span>
                  {t(`location.${l.value}`)}
                </button>
              ))}
            </div>
          </div>

          {data.location_type !== 'online' && (
            <div className="soc-field">
              <label className="soc-field__label" htmlFor="req-addr">{t('request_form.step3.address_label')} *</label>
              <input
                id="req-addr"
                className="soc-field__input"
                maxLength={200}
                placeholder={t('request_form.step3.address_placeholder')}
                value={data.location_address}
                onChange={(e) => update('location_address', e.target.value)}
              />
              <div className="soc-field__hint">{t('request_form.step3.address_hint')}</div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Safety */}
      {step === 4 && (
        <div>
          <h3 className="soc-form__title">{t('request_form.step4.title')}</h3>
          <p className="soc-form__subtitle">{t('request_form.step4.subtitle')}</p>

          <div className="soc-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
              <input type="checkbox" checked={data.is_anonymous} onChange={(e) => update('is_anonymous', e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('request_form.step4.anonymous_title')} />
              <span>
                <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('request_form.step4.anonymous_title')}</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('request_form.step4.anonymous_desc')}</span>
              </span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
              <input type="checkbox" checked={data.require_background_check} onChange={(e) => update('require_background_check', e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('request_form.step4.bg_check_title')} />
              <span>
                <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('request_form.step4.bg_check_title')}</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('request_form.step4.bg_check_desc')}</span>
              </span>
            </label>
          </div>

          <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '12px', padding: '1rem', marginTop: '1rem', fontSize: '0.8125rem', color: '#92400e', lineHeight: 1.6 }}>
            <strong>🛡️ {t('request_form.step4.tips_title')}:</strong>
            <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem' }}>
              <li>{t('request_form.step4.tip_public')}</li>
              <li>{t('request_form.step4.tip_trusted')}</li>
              <li>{t('request_form.step4.tip_uncomfortable')}</li>
              <li>{t('request_form.step4.tip_emergency')}</li>
            </ul>
          </div>
        </div>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <div>
          <h3 className="soc-form__title">{t('request_form.step5.title')}</h3>
          <p className="soc-form__subtitle">{t('request_form.step5.subtitle')}</p>

          <div className="soc-confirm__detail">
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.type')}</span>
              <span className="soc-confirm__detail-value"><span aria-hidden="true">{typeInfo?.emoji} </span>{typeLabel}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.urgency')}</span>
              <span className="soc-confirm__detail-value">{t(`urgency.${data.urgency_level}`)}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.duration')}</span>
              <span className="soc-confirm__detail-value">{t(`duration.${data.duration_estimate_minutes}`)}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.place')}</span>
              <span className="soc-confirm__detail-value">
                {t(`location.${data.location_type}`)}
                {data.location_address ? ` — ${data.location_address}` : ''}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.anonymous')}</span>
              <span className="soc-confirm__detail-value">{data.is_anonymous ? t('common.yes') : t('common.no')}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">{t('request_form.step5.bg_check')}</span>
              <span className="soc-confirm__detail-value">{data.require_background_check ? t('common.yes') : t('common.no')}</span>
            </div>
          </div>

          <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>{t('request_form.step5.description')}</div>
            <div style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.6 }}>{data.description}</div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="soc-form__actions">
        <button type="button" className="soc-btn soc-btn--secondary" onClick={step === 1 ? onBack : () => setStep(step - 1)}>
          {t('common.back')}
        </button>
        <button
          type="button"
          className="soc-btn soc-btn--primary"
          onClick={handleNext}
          disabled={!canNext()}
          style={{ flex: 1 }}
        >
          {step === 5 ? t('request_form.submit') : t('common.next')}
        </button>
      </div>
    </div>
  );
}
