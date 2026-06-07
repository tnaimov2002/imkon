/**
 * AddRelationshipDialog — RHF + zod form that inserts a real pending
 * account_delegations row. The scope picker shows plain-language consequence
 * text so the grantor understands exactly what they are granting before they
 * send the invite. Validates at the boundary; surfaces toasts; honest
 * "pending configuration" message if the table is missing.
 */
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { toast } from 'sonner';
import {
  createDelegation,
  DELEGATION_RELATIONSHIPS,
  DELEGATION_SCOPES,
  isSensitiveScope,
  type DelegationRelationship,
  type DelegationScope,
} from '../lib/multiAccountApi';

interface AddRelationshipDialogProps {
  isOpen: boolean;
  onClose: () => void;
  grantorId: string;
  /** Preselected relationship from the card the user clicked. */
  initialRelationship: DelegationRelationship;
  onCreated: () => void;
}

const schema = z.object({
  granteeEmail: z.string().trim().min(1).email(),
  relationship: z.enum(['family', 'guardian', 'caregiver', 'business', 'legal']),
  scope: z.enum(['documents', 'medical', 'financial', 'full']),
  message: z.string().trim().max(1000).optional(),
});

type FormValues = z.infer<typeof schema>;

export function AddRelationshipDialog({
  isOpen,
  onClose,
  grantorId,
  initialRelationship,
  onCreated,
}: AddRelationshipDialogProps) {
  const { t } = useTranslation('multi-account');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      granteeEmail: '',
      relationship: initialRelationship,
      scope: 'documents',
      message: '',
    },
  });

  // Keep the relationship synced to whichever card opened the dialog.
  useEffect(() => {
    if (isOpen) {
      reset({
        granteeEmail: '',
        relationship: initialRelationship,
        scope: 'documents',
        message: '',
      });
    }
  }, [isOpen, initialRelationship, reset]);

  const selectedScope = watch('scope') as DelegationScope;

  const onSubmit = async (values: FormValues) => {
    const res = await createDelegation(grantorId, {
      granteeEmail: values.granteeEmail,
      relationship: values.relationship,
      scope: values.scope,
      ...(values.message?.trim() ? { message: values.message.trim() } : {}),
    });
    if (res.data) {
      toast.success(t('add.created'));
      reset();
      onCreated();
      onClose();
      return;
    }
    if (res.backendMissing) {
      toast.error(t('add.pendingConfig'));
      return;
    }
    toast.error(res.error ?? t('add.createError'));
  };

  const relationshipOptions = DELEGATION_RELATIONSHIPS.map((r) => ({
    value: r,
    label: t(`guide.${r}.label`),
  }));
  const scopeOptions = DELEGATION_SCOPES.map((s) => ({
    value: s,
    label: t(`scope.${s}.label`),
  }));

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('add.dialogTitle')}
      description={t('add.dialogDescription')}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          type="email"
          label={t('add.emailLabel')}
          placeholder={t('add.emailPlaceholder')}
          autoComplete="email"
          required
          error={errors.granteeEmail ? t('add.errors.email') : undefined}
          {...register('granteeEmail')}
        />

        <Select
          label={t('add.relationshipLabel')}
          options={relationshipOptions}
          required
          error={errors.relationship ? t('add.errors.relationship') : undefined}
          {...register('relationship')}
        />

        <Select
          label={t('add.scopeLabel')}
          options={scopeOptions}
          required
          error={errors.scope ? t('add.errors.scope') : undefined}
          {...register('scope')}
        />

        {/* Plain-language consequence text for the chosen scope */}
        <div
          className="p-3 rounded-xl border"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}
          role="note"
          aria-live="polite"
        >
          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>{t('add.consequenceTitle')}</p>
          <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
            {t(`scope.${selectedScope}.consequence`)}
          </p>
          {isSensitiveScope(selectedScope) && (
            <p className="text-xs mt-2 flex items-start gap-1 text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{t('incoming.sensitiveNotice')}</span>
            </p>
          )}
        </div>

        <Textarea
          label={t('add.messageLabel')}
          placeholder={t('add.messagePlaceholder')}
          rows={3}
          maxLength={1000}
          {...register('message')}
        />

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t('add.cancel')}
          </Button>
          <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
            {isSubmitting ? t('add.submitting') : t('add.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
