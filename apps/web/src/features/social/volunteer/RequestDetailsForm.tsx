import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { URGENCY_OPTIONS, LOCATION_TYPES, REQUEST_TYPES } from '../socialApi';
import '../social.css';

interface RequestData {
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
  volunteer_preferences: {
    gender_preference?: string;
    language_requirements?: string[];
  };
}

interface Props {
  requestType: string;
  onBack: () => void;
  onSubmit: (data: RequestData) => void;
}

const STEPS = [
  { num: 1, label: 'Tavsif' },
  { num: 2, label: 'Vaqt' },
  { num: 3, label: 'Joy' },
  { num: 4, label: 'Xavfsizlik' },
  { num: 5, label: 'Tekshirish' },
];

const DURATION_OPTIONS = [
  { value: 30, label: '30 daqiqa' },
  { value: 60, label: '1 soat' },
  { value: 120, label: '2 soat' },
  { value: 180, label: '3-4 soat' },
  { value: 480, label: 'Butun kun' },
];

export function RequestDetailsForm({ requestType, onBack, onSubmit }: Props) {
  const [step, setStep] = useState(1);
  const typeInfo = REQUEST_TYPES.find((t) => t.value === requestType);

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
    volunteer_preferences: {},
  });

  const update = <K extends keyof RequestData>(key: K, value: RequestData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const canNext = (): boolean => {
    if (step === 1) return data.description.length >= 20;
    return true;
  };

  const handleNext = () => {
    if (step < 5) setStep(step + 1);
    else onSubmit(data);
  };

  return (
    <div className="soc-form">
      {/* Header */}
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button className="soc-types__back" onClick={step === 1 ? onBack : () => setStep(step - 1)} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
        <h2 className="soc-types__title">
          {typeInfo?.emoji} {typeInfo?.label} — so'rov
        </h2>
      </div>

      {/* Step indicator */}
      <div className="soc-form__step-indicator">
        {STEPS.map((s, i) => (
          <div key={s.num} style={{ display: 'contents' }}>
            <div
              className={`soc-form__step ${
                step > s.num ? 'soc-form__step--done' :
                step === s.num ? 'soc-form__step--active' :
                'soc-form__step--pending'
              }`}
            >
              {step > s.num ? <Check style={{ width: 14, height: 14 }} /> : s.num}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`soc-form__step-line ${step > s.num ? 'soc-form__step-line--done' : ''}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Description */}
      {step === 1 && (
        <div>
          <h3 className="soc-form__title">Aniq nima kerak?</h3>
          <p className="soc-form__subtitle">Batafsil yozing — ko'ngilli sizning ehtiyojingizni yaxshi tushunsin</p>

          <div className="soc-field">
            <label className="soc-field__label">Tavsif *</label>
            <textarea
              className="soc-field__textarea"
              placeholder="Masalan: Ertalab shifokorga borishim kerak, lekin o'zim yura olmayman. Nogironlar aravachasi bor, mashina kerak..."
              value={data.description}
              onChange={(e) => update('description', e.target.value)}
              rows={5}
            />
            <div className="soc-field__char-count" style={{ color: data.description.length < 20 ? '#f43f5e' : '#22c55e' }}>
              {data.description.length} / 500 (kamida 20)
            </div>
          </div>

          <div className="soc-field">
            <label className="soc-field__label">Ko'ngilli bilishi kerak (ixtiyoriy)</label>
            <textarea
              className="soc-field__textarea"
              placeholder="Allergiyalar, uy hayvonlari, oila holati..."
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
          <h3 className="soc-form__title">Qachon yordam kerak?</h3>
          <p className="soc-form__subtitle">Vaqt va shoshilinchlik darajasini tanlang</p>

          <div className="soc-field">
            <label className="soc-field__label">Shoshilinchlik</label>
            <div className="soc-radio-group">
              {URGENCY_OPTIONS.map((u) => (
                <div
                  key={u.value}
                  className={`soc-radio-item ${data.urgency_level === u.value ? 'soc-radio-item--selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => update('urgency_level', u.value)}
                  onKeyDown={(e) => e.key === 'Enter' && update('urgency_level', u.value)}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: u.color, display: 'inline-block', marginRight: 6 }} />
                  {u.label}
                </div>
              ))}
            </div>
          </div>

          <div className="soc-field">
            <label className="soc-field__label">Vaqt turi</label>
            <div className="soc-radio-group">
              <div
                className={`soc-radio-item ${!data.is_flexible_timing ? 'soc-radio-item--selected' : ''}`}
                role="button" tabIndex={0}
                onClick={() => update('is_flexible_timing', false)}
                onKeyDown={(e) => e.key === 'Enter' && update('is_flexible_timing', false)}
              >
                📅 Aniq sana va vaqt
              </div>
              <div
                className={`soc-radio-item ${data.is_flexible_timing ? 'soc-radio-item--selected' : ''}`}
                role="button" tabIndex={0}
                onClick={() => update('is_flexible_timing', true)}
                onKeyDown={(e) => e.key === 'Enter' && update('is_flexible_timing', true)}
              >
                🔄 Moslashuvchan
              </div>
            </div>
          </div>

          {!data.is_flexible_timing && (
            <div className="soc-field">
              <label className="soc-field__label">Sana va vaqt</label>
              <input
                type="datetime-local"
                className="soc-field__input"
                value={data.scheduled_for}
                onChange={(e) => update('scheduled_for', e.target.value)}
              />
            </div>
          )}

          <div className="soc-field">
            <label className="soc-field__label">Taxminiy davomiylik</label>
            <div className="soc-radio-group">
              {DURATION_OPTIONS.map((d) => (
                <div
                  key={d.value}
                  className={`soc-radio-item ${data.duration_estimate_minutes === d.value ? 'soc-radio-item--selected' : ''}`}
                  role="button" tabIndex={0}
                  onClick={() => update('duration_estimate_minutes', d.value)}
                  onKeyDown={(e) => e.key === 'Enter' && update('duration_estimate_minutes', d.value)}
                >
                  {d.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Location */}
      {step === 3 && (
        <div>
          <h3 className="soc-form__title">Qayerda yordam kerak?</h3>
          <p className="soc-form__subtitle">Joy turini tanlang</p>

          <div className="soc-field">
            <label className="soc-field__label">Joy turi</label>
            <div className="soc-radio-group">
              {LOCATION_TYPES.map((l) => (
                <div
                  key={l.value}
                  className={`soc-radio-item ${data.location_type === l.value ? 'soc-radio-item--selected' : ''}`}
                  role="button" tabIndex={0}
                  onClick={() => update('location_type', l.value)}
                  onKeyDown={(e) => e.key === 'Enter' && update('location_type', l.value)}
                >
                  {l.value === 'home' ? '🏠' : l.value === 'other' ? '📍' : '💻'} {l.label}
                </div>
              ))}
            </div>
          </div>

          {data.location_type !== 'online' && (
            <div className="soc-field">
              <label className="soc-field__label">Manzil</label>
              <input
                className="soc-field__input"
                placeholder="Toshkent, Chilonzor tumani, 7-mavze..."
                value={data.location_address}
                onChange={(e) => update('location_address', e.target.value)}
              />
              <div className="soc-field__hint">To'liq manzil ko'ngilli tasdiqlangandan keyin ko'rsatiladi</div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Safety */}
      {step === 4 && (
        <div>
          <h3 className="soc-form__title">Xavfsizlik va maxfiylik</h3>
          <p className="soc-form__subtitle">Sizning xavfsizligingiz — birinchi o'rinda</p>

          <div className="soc-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
              <input
                type="checkbox"
                checked={data.is_anonymous}
                onChange={(e) => update('is_anonymous', e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>Anonim so'rov</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Ismingiz ko'ngilli tasdiqlangunga qadar yashiriladi</div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
              <input
                type="checkbox"
                checked={data.require_background_check}
                onChange={(e) => update('require_background_check', e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>Faqat tekshiruvdan o'tgan ko'ngillilar</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Shaxsi tasdiqlangan va jinoyat tekshiruvidan o'tgan</div>
              </div>
            </label>
          </div>

          <div style={{
            background: '#fffbeb', border: '1px solid #fef3c7',
            borderRadius: '12px', padding: '1rem', marginTop: '1rem',
            fontSize: '0.8125rem', color: '#92400e', lineHeight: 1.6,
          }}>
            <strong>🛡️ Xavfsizlik maslahatlar:</strong>
            <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem' }}>
              <li>Birinchi uchrashuvni ommaviy joyda belgilang</li>
              <li>"Ishonchli shaxs" funksiyasidan foydalaning</li>
              <li>Noqulay his qilsangiz — uchrashuv tugatish tugmasini bosing</li>
              <li>Shoshilinch holatlarda 112 ga qo'ng'iroq qiling</li>
            </ul>
          </div>
        </div>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <div>
          <h3 className="soc-form__title">So'rovni tekshiring</h3>
          <p className="soc-form__subtitle">Barcha ma'lumotlar to'g'ri ekanini tekshiring</p>

          <div className="soc-confirm__detail">
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Yordam turi</span>
              <span className="soc-confirm__detail-value">{typeInfo?.emoji} {typeInfo?.label}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Shoshilinchlik</span>
              <span className="soc-confirm__detail-value">
                {URGENCY_OPTIONS.find((u) => u.value === data.urgency_level)?.label}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Davomiylik</span>
              <span className="soc-confirm__detail-value">
                {DURATION_OPTIONS.find((d) => d.value === data.duration_estimate_minutes)?.label}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Joy</span>
              <span className="soc-confirm__detail-value">
                {LOCATION_TYPES.find((l) => l.value === data.location_type)?.label}
                {data.location_address ? ` — ${data.location_address}` : ''}
              </span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Anonim</span>
              <span className="soc-confirm__detail-value">{data.is_anonymous ? 'Ha' : "Yo'q"}</span>
            </div>
            <div className="soc-confirm__detail-row">
              <span className="soc-confirm__detail-label">Tekshiruv talab</span>
              <span className="soc-confirm__detail-value">{data.require_background_check ? 'Ha' : "Yo'q"}</span>
            </div>
          </div>

          <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>Tavsif</div>
            <div style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.6 }}>{data.description}</div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="soc-form__actions">
        <button className="soc-btn soc-btn--secondary" onClick={step === 1 ? onBack : () => setStep(step - 1)}>
          ← Orqaga
        </button>
        <button
          className="soc-btn soc-btn--primary"
          onClick={handleNext}
          disabled={!canNext()}
          style={{ flex: 1 }}
        >
          {step === 5 ? "So'rov yuborish ✓" : 'Keyingi →'}
        </button>
      </div>
    </div>
  );
}
