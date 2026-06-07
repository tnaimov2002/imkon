/**
 * PartnerInquiryDialog — real partnership inquiry form. Submits via the deployed
 * `partnership-inquiry-submit` edge function (embedWidgetsApi.submitPartnerInquiry).
 * RHF + zod validation, loading state, honest success/error via sonner toast.
 * Never shows success unless the function returned ok.
 */
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import {
  partnerInquirySchema, submitPartnerInquiry, type PartnerInquiryInput,
} from './embedWidgetsApi';

interface PartnerInquiryDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PartnerInquiryDialog({ isOpen, onClose }: PartnerInquiryDialogProps) {
  const { t } = useTranslation('embed-widgets');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PartnerInquiryInput>({
    resolver: zodResolver(partnerInquirySchema),
    defaultValues: {
      organization_name: '',
      contact_name: '',
      contact_email: '',
      contact_phone: '',
      message: '',
    },
  });

  const onSubmit = async (values: PartnerInquiryInput) => {
    const error = await submitPartnerInquiry(values);
    if (error) {
      toast.error(t('partner.error'));
      return;
    }
    toast.success(t('partner.success'));
    reset();
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('partner.title')}
      description={t('partner.description')}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label={t('partner.orgName')}
          required
          error={errors.organization_name ? t('partner.invalidOrg') : undefined}
          {...register('organization_name')}
        />
        <Input
          label={t('partner.contactName')}
          required
          error={errors.contact_name ? t('partner.invalidName') : undefined}
          {...register('contact_name')}
        />
        <Input
          label={t('partner.email')}
          type="email"
          required
          error={errors.contact_email ? t('partner.invalidEmail') : undefined}
          {...register('contact_email')}
        />
        <Input
          label={t('partner.phone')}
          type="tel"
          {...register('contact_phone')}
        />
        <Textarea
          label={t('partner.message')}
          rows={3}
          {...register('message')}
        />
        <div className="flex gap-3 justify-end pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            {t('partner.cancel')}
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {t('partner.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
