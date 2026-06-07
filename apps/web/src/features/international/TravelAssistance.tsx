/**
 * TravelAssistance — Real international-travel assistance intake.
 *
 * P0 FIX: the previous version showed a fake lock/consent guarantee while
 * DISCARDING disability-related PII. This version submits a genuine request via
 * submit_assistance_request RPC (type 'international_travel'), only shows success
 * on a confirmed insert, and replaces the false consent copy with an accurate
 * statement of the real RLS handling. Form is fully labelled (fieldset/legend +
 * htmlFor/id), validated with zod, gated on auth, with aria-live feedback.
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { submitTravelAssistance } from './internationalApi';

interface Props {
  onBack: () => void;
}

const SERVICE_KEYS = [
  'local_resources',
  'local_buddy',
  'transport',
  'medical_info',
  'cultural_guide',
  'emergency_contacts',
  'translation',
] as const;
type ServiceKey = (typeof SERVICE_KEYS)[number];

const COUNTRY_KEYS = ['kz', 'tr', 'kr', 'de', 'gb', 'in'] as const;

const travelSchema = z.object({
  country: z.string().min(1),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  services: z.array(z.string()),
  notes: z.string().trim().max(2000).optional(),
});

export function TravelAssistance({ onBack }: Props) {
  const { t } = useTranslation('international');
  const { user, isLoading: authLoading } = useAuth();

  const [country, setCountry] = useState<string>(COUNTRY_KEYS[0]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [services, setServices] = useState<Set<ServiceKey>>(new Set());
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);

  const toggleService = (key: ServiceKey) => {
    setServices((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const buildDescription = (): string => {
    const countryLabel = t(`travel.country.${country}`);
    const serviceLabels = Array.from(services).map((s) => t(`travel.service.${s}`));
    const parts = [
      `${t('travel.field.destination')}: ${countryLabel}`,
      dateFrom || dateTo
        ? `${t('travel.field.dates')}: ${dateFrom || '—'} → ${dateTo || '—'}`
        : null,
      serviceLabels.length
        ? `${t('travel.field.services')}: ${serviceLabels.join(', ')}`
        : null,
      notes.trim() ? `${t('travel.field.notes')}: ${notes.trim()}` : null,
    ].filter(Boolean);
    return parts.join('\n');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error(t('travel.sign_in_required'));
      return;
    }
    const parsed = travelSchema.safeParse({
      country,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      services: Array.from(services),
      notes: notes.trim() || undefined,
    });
    if (!parsed.success) {
      toast.error(t('travel.invalid'));
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitTravelAssistance({
        description: buildDescription(),
        location: t(`travel.country.${country}`),
      });
      setRequestId(result.requestId);
      toast.success(t('travel.submitted'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('travel.error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (requestId !== null) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem 0' }} role="status" aria-live="polite">
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }} aria-hidden="true">
          ✈️
        </div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{t('travel.success_title')}</h2>
        <p style={{ fontSize: '0.85rem', color: '#4b5563', maxWidth: 420, margin: '0 auto 0.5rem' }}>
          {t('travel.success_body')}
        </p>
        {requestId && (
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '1rem' }}>
            {t('travel.request_ref', { id: requestId.slice(0, 8) })}
          </p>
        )}
        <button className="intl-btn intl-btn-outline" onClick={onBack}>
          {t('travel.back_home')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <button className="intl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="intl-section-title" style={{ fontSize: '1.3rem' }}>
        {t('travel.title')}
      </h1>
      <p style={{ fontSize: '0.82rem', color: '#4b5563', marginBottom: '1rem' }}>
        {t('travel.intro')}
      </p>

      {!authLoading && !user && (
        <div
          role="alert"
          style={{
            background: '#fffbeb',
            border: '1.5px solid #fde68a',
            borderRadius: '12px',
            padding: '0.75rem',
            fontSize: '0.8rem',
            color: '#92400e',
            marginBottom: '1rem',
            maxWidth: 500,
          }}
        >
          {t('travel.sign_in_notice')}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '1.25rem',
          border: '1.5px solid #e5e7eb',
          maxWidth: 500,
        }}
      >
        <div style={{ marginBottom: '0.75rem' }}>
          <label
            htmlFor="travel-country"
            style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}
          >
            {t('travel.field.destination')}
          </label>
          <select
            id="travel-country"
            name="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              borderRadius: '10px',
              border: '1.5px solid #d1d5db',
              fontSize: '0.82rem',
            }}
          >
            {COUNTRY_KEYS.map((c) => (
              <option key={c} value={c}>
                {t(`travel.country.${c}`)}
              </option>
            ))}
          </select>
        </div>

        <fieldset style={{ border: 'none', padding: 0, margin: '0 0 0.75rem' }}>
          <legend style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            {t('travel.field.dates')}
          </legend>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="travel-from" className="intl-sr-only">
                {t('travel.date_from')}
              </label>
              <input
                id="travel-from"
                name="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '10px',
                  border: '1.5px solid #d1d5db',
                  fontSize: '0.82rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="travel-to" className="intl-sr-only">
                {t('travel.date_to')}
              </label>
              <input
                id="travel-to"
                name="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '10px',
                  border: '1.5px solid #d1d5db',
                  fontSize: '0.82rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>
        </fieldset>

        <fieldset style={{ border: 'none', padding: 0, margin: '0 0 0.75rem' }}>
          <legend style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            {t('travel.field.services')}
          </legend>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {SERVICE_KEYS.map((s) => (
              <label
                key={s}
                style={{ display: 'flex', gap: '0.3rem', fontSize: '0.78rem', alignItems: 'center' }}
              >
                <input
                  type="checkbox"
                  name="services"
                  value={s}
                  checked={services.has(s)}
                  onChange={() => toggleService(s)}
                />{' '}
                {t(`travel.service.${s}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <div style={{ marginBottom: '0.75rem' }}>
          <label
            htmlFor="travel-notes"
            style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}
          >
            {t('travel.field.notes')}
          </label>
          <textarea
            id="travel-notes"
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={2000}
            placeholder={t('travel.notes_placeholder')}
            style={{
              width: '100%',
              padding: '0.5rem',
              borderRadius: '10px',
              border: '1.5px solid #d1d5db',
              fontSize: '0.82rem',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* ACCURATE data-handling statement (no fabricated consent guarantee). */}
        <div
          style={{
            background: '#eff6ff',
            borderRadius: '10px',
            padding: '0.6rem',
            marginBottom: '0.75rem',
            fontSize: '0.75rem',
            color: '#1e40af',
            display: 'flex',
            gap: '0.4rem',
            alignItems: 'flex-start',
          }}
        >
          <ShieldCheck size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{t('travel.rls_notice')}</span>
        </div>

        <button
          type="submit"
          className="intl-btn intl-btn-primary"
          style={{ width: '100%' }}
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="intl-spin" aria-hidden="true" /> {t('travel.submitting')}
            </>
          ) : (
            <>✈️ {t('travel.submit')}</>
          )}
        </button>
      </form>
    </div>
  );
}
