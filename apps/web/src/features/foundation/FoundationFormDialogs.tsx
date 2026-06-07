/**
 * Foundation lead-capture dialogs:
 *   - PartnershipInquiryDialog: corporate partnership inquiry → deployed
 *     `partnership-inquiry-submit` Edge Function.
 *   - GrantApplyDialog: grant interest → routed through the same Edge Function
 *     with a 'grant' partnership_type (honest recorded inquiry, not approval).
 *
 * Both use react-hook-form + zod, validate at the boundary, have pending state,
 * and surface real success/error via sonner. No fabricated success.
 */
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog } from '@/components/ui/Dialog';
import {
  submitPartnershipInquiry,
  submitGrantApplication,
  getFoundationErrorMessage,
} from './foundationApi';

const PARTNERSHIP_TYPES = ['bronze', 'silver', 'gold', 'platinum', 'other'] as const;

const partnershipSchema = z.object({
  organizationName: z.string().trim().min(1).max(200),
  partnershipType: z.enum(PARTNERSHIP_TYPES),
  contactName: z.string().trim().min(1).max(120),
  contactEmail: z.string().trim().min(1).email(),
  contactPhone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
});
type PartnershipValues = z.infer<typeof partnershipSchema>;

interface PartnershipProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PartnershipInquiryDialog({ isOpen, onClose }: PartnershipProps) {
  const { t } = useTranslation('foundation');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PartnershipValues>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      organizationName: '',
      partnershipType: 'silver',
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      message: '',
    },
  });

  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await submitPartnershipInquiry({
        organizationName: values.organizationName,
        partnershipType: values.partnershipType,
        contactName: values.contactName,
        contactEmail: values.contactEmail,
        ...(values.contactPhone ? { contactPhone: values.contactPhone } : {}),
        ...(values.message ? { message: values.message } : {}),
      });
      toast.success(t('partners.inquiry.success'));
      onClose();
    } catch (err) {
      console.error('submitPartnershipInquiry failed:', getFoundationErrorMessage(err));
      toast.error(t('partners.inquiry.error'));
    }
  });

  return (
    <Dialog
      isOpen={isOpen}
      onClose={() => (isSubmitting ? undefined : onClose())}
      title={t('partners.inquiry.title')}
      description={t('partners.inquiry.subtitle')}
      size="md"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-org-name">{t('partners.inquiry.org_label')}</label>
          <input id="fnd-org-name" className="fnd-field__input" {...register('organizationName')} aria-invalid={!!errors.organizationName} />
          {errors.organizationName && <p className="fnd-field__error">{t('partners.inquiry.required')}</p>}
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-ptype">{t('partners.inquiry.type_label')}</label>
          <select id="fnd-ptype" className="fnd-field__input" {...register('partnershipType')}>
            {PARTNERSHIP_TYPES.map((tier) => (
              <option key={tier} value={tier}>{t(`partners.tiers.${tier}.name`)}</option>
            ))}
          </select>
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-contact-name">{t('partners.inquiry.name_label')}</label>
          <input id="fnd-contact-name" className="fnd-field__input" {...register('contactName')} aria-invalid={!!errors.contactName} />
          {errors.contactName && <p className="fnd-field__error">{t('partners.inquiry.required')}</p>}
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-contact-email">{t('partners.inquiry.email_label')}</label>
          <input id="fnd-contact-email" className="fnd-field__input" type="email" inputMode="email" {...register('contactEmail')} aria-invalid={!!errors.contactEmail} />
          {errors.contactEmail && <p className="fnd-field__error">{t('partners.inquiry.email_invalid')}</p>}
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-contact-phone">{t('partners.inquiry.phone_label')}</label>
          <input id="fnd-contact-phone" className="fnd-field__input" type="tel" inputMode="tel" {...register('contactPhone')} />
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-msg">{t('partners.inquiry.message_label')}</label>
          <textarea id="fnd-msg" className="fnd-field__input" rows={3} {...register('message')} />
        </div>

        <div className="fnd-dialog-actions">
          <button type="button" className="fnd-btn fnd-btn-outline" onClick={onClose} disabled={isSubmitting}>
            {t('donate.cancel')}
          </button>
          <button type="submit" className="fnd-btn fnd-btn-primary" style={{ flex: 1 }} disabled={isSubmitting}>
            {isSubmitting ? (
              <><Loader2 size={16} aria-hidden="true" className="fnd-spin" />{t('partners.inquiry.submitting')}</>
            ) : (
              <><Send size={16} aria-hidden="true" />{t('partners.inquiry.submit')}</>
            )}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

const grantSchema = z.object({
  applicantName: z.string().trim().min(1).max(120),
  applicantEmail: z.string().trim().min(1).email(),
  applicantPhone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
});
type GrantValues = z.infer<typeof grantSchema>;

interface GrantProps {
  programId: string | null;
  programTitle: string;
  onClose: () => void;
}

export function GrantApplyDialog({ programId, programTitle, onClose }: GrantProps) {
  const { t } = useTranslation('foundation');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GrantValues>({
    resolver: zodResolver(grantSchema),
    defaultValues: { applicantName: '', applicantEmail: '', applicantPhone: '', message: '' },
  });

  useEffect(() => {
    if (programId) reset();
  }, [programId, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!programId) return;
    try {
      await submitGrantApplication({
        programId,
        programTitle,
        applicantName: values.applicantName,
        applicantEmail: values.applicantEmail,
        ...(values.applicantPhone ? { applicantPhone: values.applicantPhone } : {}),
        ...(values.message ? { message: values.message } : {}),
      });
      toast.success(t('programs.apply_form.success'));
      onClose();
    } catch (err) {
      console.error('submitGrantApplication failed:', getFoundationErrorMessage(err));
      toast.error(t('programs.apply_form.error'));
    }
  });

  return (
    <Dialog
      isOpen={programId !== null}
      onClose={() => (isSubmitting ? undefined : onClose())}
      title={t('programs.apply_form.title', { title: programTitle })}
      description={t('programs.apply_form.subtitle')}
      size="md"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-grant-name">{t('programs.apply_form.name_label')}</label>
          <input id="fnd-grant-name" className="fnd-field__input" {...register('applicantName')} aria-invalid={!!errors.applicantName} />
          {errors.applicantName && <p className="fnd-field__error">{t('partners.inquiry.required')}</p>}
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-grant-email">{t('programs.apply_form.email_label')}</label>
          <input id="fnd-grant-email" className="fnd-field__input" type="email" inputMode="email" {...register('applicantEmail')} aria-invalid={!!errors.applicantEmail} />
          {errors.applicantEmail && <p className="fnd-field__error">{t('partners.inquiry.email_invalid')}</p>}
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-grant-phone">{t('programs.apply_form.phone_label')}</label>
          <input id="fnd-grant-phone" className="fnd-field__input" type="tel" inputMode="tel" {...register('applicantPhone')} />
        </div>

        <div className="fnd-field">
          <label className="fnd-field__label" htmlFor="fnd-grant-msg">{t('programs.apply_form.message_label')}</label>
          <textarea id="fnd-grant-msg" className="fnd-field__input" rows={3} {...register('message')} />
        </div>

        <p className="fnd-donate-note">{t('programs.apply_form.note')}</p>

        <div className="fnd-dialog-actions">
          <button type="button" className="fnd-btn fnd-btn-outline" onClick={onClose} disabled={isSubmitting}>
            {t('donate.cancel')}
          </button>
          <button type="submit" className="fnd-btn fnd-btn-primary" style={{ flex: 1 }} disabled={isSubmitting}>
            {isSubmitting ? (
              <><Loader2 size={16} aria-hidden="true" className="fnd-spin" />{t('programs.apply_form.submitting')}</>
            ) : (
              <><Send size={16} aria-hidden="true" />{t('programs.apply_form.submit')}</>
            )}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
