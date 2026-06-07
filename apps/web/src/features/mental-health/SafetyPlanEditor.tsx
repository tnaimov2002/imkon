import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { createSafetyPlan, updateSafetyPlan, type SafetyPlanRow, type SafetyPlanFields } from './mentalHealthApi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  existing: SafetyPlanRow | null;
  onSaved: (plan: SafetyPlanRow) => void;
}

const formSchema = z.object({
  warning_signs: z.string(),
  coping_strategies: z.string(),
  reasons_for_living: z.string(),
  people_to_contact: z.string(),
  professional_contacts: z.string(),
  environment_safety: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

const FIELD_KEYS: (keyof FormValues)[] = [
  'warning_signs',
  'coping_strategies',
  'reasons_for_living',
  'people_to_contact',
  'professional_contacts',
  'environment_safety',
];

/** Split a textarea value into a trimmed, non-empty string array. */
function toLines(value: string): string[] {
  return value.split('\n').map((l) => l.trim()).filter(Boolean);
}

function joinLines(value: string[] | { entries?: string[] } | null | undefined): string {
  if (!value) return '';
  if (Array.isArray(value)) return value.join('\n');
  return (value.entries ?? []).join('\n');
}

export function SafetyPlanEditor({ isOpen, onClose, existing, onSaved }: Props) {
  const { t } = useTranslation('mental-health');
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      warning_signs: joinLines(existing?.warning_signs),
      coping_strategies: joinLines(existing?.coping_strategies),
      reasons_for_living: joinLines(existing?.reasons_for_living),
      people_to_contact: joinLines(existing?.people_to_contact),
      professional_contacts: joinLines(existing?.professional_contacts),
      environment_safety: joinLines(existing?.environment_safety),
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.id) {
      toast.error(t('safetyPlan.loginRequired'));
      return;
    }
    const fields: SafetyPlanFields = {
      warning_signs: toLines(values.warning_signs),
      coping_strategies: toLines(values.coping_strategies),
      reasons_for_living: toLines(values.reasons_for_living),
      people_to_contact: { entries: toLines(values.people_to_contact) },
      professional_contacts: { entries: toLines(values.professional_contacts) },
      environment_safety: toLines(values.environment_safety),
    };

    const result = existing
      ? await updateSafetyPlan(existing.id, fields)
      : await createSafetyPlan(user.id, fields);

    if (result.data) {
      toast.success(t('safetyPlan.saved'));
      onSaved(result.data);
      onClose();
    } else {
      toast.error(result.error ?? t('safetyPlan.saveError'));
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t('safetyPlan.dialogTitle')} description={t('safetyPlan.dialogDesc')} size="lg">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
          {FIELD_KEYS.map((key) => (
            <div key={key}>
              <label htmlFor={`sp-${key}`} style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', color: '#111827', marginBottom: '0.2rem' }}>
                {t(`safetyPlan.fields.${key}`)}
              </label>
              <p id={`sp-${key}-hint`} style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.35rem' }}>
                {t(`safetyPlan.fields.${key}_hint`)}
              </p>
              <textarea
                id={`sp-${key}`}
                aria-describedby={`sp-${key}-hint`}
                rows={3}
                placeholder={t('safetyPlan.placeholder')}
                {...register(key)}
                style={{ width: '100%', borderRadius: '10px', border: '1.5px solid #e5e7eb', padding: '0.5rem 0.75rem', fontSize: '0.85rem', resize: 'vertical', minHeight: 64 }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
          <button type="button" className="mh-btn mh-btn-outline" onClick={onClose} disabled={isSubmitting}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="mh-btn mh-btn-primary" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" />}
            {isSubmitting ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
