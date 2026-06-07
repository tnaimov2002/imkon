/**
 * CommissionFlow.tsx — Real multi-step commission request.
 *
 * Step state advances through the stepper as the user fills the form, and on
 * submit a genuine marketplace.custom_requests row is created (status 'pending').
 * No fabricated approval — after submission the UI honestly states the request is
 * pending artisan review. RHF-free controlled inputs + zod validation; auth-gated.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { Handshake, Loader2, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './artisanalApi';

const CRAFT_OPTIONS = ['textiles', 'ceramics', 'jewelry', 'art'] as const;
type CraftOption = (typeof CRAFT_OPTIONS)[number];

const commissionSchema = z.object({
  craftType: z.enum(CRAFT_OPTIONS),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).optional(),
});

const STEP_KEYS = ['request', 'review', 'agreement', 'crafting', 'delivery'] as const;

export function CommissionFlow() {
  const { t } = useTranslation('artisanal');
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [craftType, setCraftType] = useState<CraftOption | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);

  const selectCraft = (craft: CraftOption) => {
    setCraftType(craft);
    setStep(1);
  };

  const back = () => {
    setTitleError(null);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async () => {
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    const parsed = commissionSchema.safeParse({
      craftType,
      title,
      description: description.trim() || undefined,
    });
    if (!parsed.success) {
      setTitleError(t('commission.title_invalid'));
      return;
    }
    setTitleError(null);
    setSubmitting(true);
    try {
      const created = await api.createCommission({
        userId: user.id,
        title: parsed.data.title,
        craftType: parsed.data.craftType,
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description }
          : {}),
      });
      setRequestId(created.id);
      setStep(1); // request submitted; remains pending review (step index 1)
      toast.success(t('commission.submitted'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('errors.commission'));
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => {
    setStep(0);
    setCraftType(null);
    setTitle('');
    setDescription('');
    setRequestId(null);
    setTitleError(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div
            className="rounded-lg p-2"
            style={{ background: 'linear-gradient(135deg, #92400e, #d97706)' }}
          >
            <Handshake className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('commission.title_heading')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('commission.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stepper — reflects REAL progress. After submit it sits at 'review'. */}
        <ol className="mb-6 flex items-center gap-1" aria-label={t('commission.steps_label')}>
          {STEP_KEYS.map((key, i) => {
            const active = i <= step;
            const current = i === step;
            return (
              <li key={key} className="flex flex-1 items-center gap-1">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    background: active ? '#92400e' : 'var(--theme-surface-2, #f3f4f6)',
                    color: active ? '#fff' : 'var(--theme-text-muted, #6b7280)',
                  }}
                  aria-current={current ? 'step' : undefined}
                >
                  {i < step ? '✓' : i + 1}
                </span>
                <span
                  className="hidden text-xs lg:block"
                  style={{ color: active ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}
                >
                  {t(`commission.step.${key}`)}
                </span>
                {i < STEP_KEYS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mx-0.5 h-0.5 flex-1"
                    style={{ background: i < step ? '#92400e' : 'var(--theme-border, #e5e7eb)' }}
                  />
                )}
              </li>
            );
          })}
        </ol>

        {requestId ? (
          <div className="text-center" role="status" aria-live="polite">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
            <p className="mt-2 font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('commission.success_title')}
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              {t('commission.success_body')}
            </p>
            <p className="mt-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              {t('commission.request_ref', { id: requestId.slice(0, 8) })}
            </p>
            <button
              type="button"
              onClick={restart}
              className="mt-4 inline-flex items-center justify-center rounded-lg border px-6 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
            >
              {t('commission.new_request')}
            </button>
          </div>
        ) : step === 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {CRAFT_OPTIONS.map((craft) => (
              <button
                key={craft}
                type="button"
                onClick={() => selectCraft(craft)}
                className="art-card-btn rounded-xl border p-4 text-left"
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                  {t(`commission.craft.${craft}.label`)}
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {t(`commission.craft.${craft}.desc`)}
                </p>
                <span className="mt-2 inline-block text-xs font-medium" style={{ color: '#b45309' }}>
                  {t('commission.start')} →
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('commission.selected', {
                craft: craftType ? t(`commission.craft.${craftType}.label`) : '',
              })}
            </p>
            <div>
              <label
                htmlFor="commission-title"
                className="mb-1 block text-sm font-medium"
                style={{ color: 'var(--theme-text)' }}
              >
                {t('commission.field_title')}
              </label>
              <input
                id="commission-title"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                aria-invalid={titleError ? true : undefined}
                aria-describedby={titleError ? 'commission-title-error' : undefined}
                className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
                style={{ borderColor: titleError ? '#b91c1c' : 'var(--theme-border)' }}
              />
              {titleError && (
                <p id="commission-title-error" className="mt-1 text-xs" style={{ color: '#b91c1c' }}>
                  {titleError}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="commission-desc"
                className="mb-1 block text-sm font-medium"
                style={{ color: 'var(--theme-text)' }}
              >
                {t('commission.field_description')}
              </label>
              <textarea
                id="commission-desc"
                name="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                placeholder={t('commission.description_placeholder')}
                className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
                style={{ borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={back}
                className="art-card-btn inline-flex items-center gap-1 rounded-lg border px-4 py-2 text-sm font-medium"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('common.back')}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
                {submitting ? t('commission.submitting') : t('commission.submit')}
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
