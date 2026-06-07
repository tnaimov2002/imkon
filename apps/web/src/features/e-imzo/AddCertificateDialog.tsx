import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  addCertificate,
  addCertificateSchema,
  type AddCertificateInput,
  type EimzoCertificate,
} from './eimzoApi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdded: (cert: EimzoCertificate) => void;
}

const CERT_TYPES = ['eimzo', 'cloud', 'token'] as const;

/**
 * Add-certificate dialog. Persists a REAL doc_certificates row with
 * verified=false — no client may assert a verified PKI certificate. zod-validated,
 * auth-guarded, with loading + success/error toasts.
 */
export function AddCertificateDialog({ isOpen, onClose, onAdded }: Props) {
  const { t } = useTranslation('e-imzo');
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddCertificateInput>({
    resolver: zodResolver(addCertificateSchema),
    defaultValues: { cert_type: 'cloud', name: '', issuer: '', issued_at: '', fingerprint: '' },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!user?.id) {
      toast.error(t('common.loginRequired'));
      return;
    }
    const { data, error } = await addCertificate(user.id, values);
    if (error || !data) {
      toast.error(error || t('addCert.saveError'));
      return;
    }
    toast.success(t('addCert.saved'));
    onAdded(data);
    reset();
  });

  return (
    <Dialog
      isOpen={isOpen}
      onClose={close}
      title={t('addCert.title')}
      description={t('addCert.description')}
      size="md"
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Input
          label={t('addCert.nameLabel')}
          placeholder={t('addCert.namePlaceholder')}
          required
          autoComplete="off"
          error={errors.name ? t('addCert.validation.nameRequired') : undefined}
          {...register('name')}
        />
        <Input
          label={t('addCert.issuerLabel')}
          placeholder={t('addCert.issuerPlaceholder')}
          required
          autoComplete="off"
          error={errors.issuer ? t('addCert.validation.issuerRequired') : undefined}
          {...register('issuer')}
        />

        <div className="space-y-1.5">
          <label htmlFor="cert-type" className="block text-sm font-medium text-gray-700">
            {t('addCert.typeLabel')}
          </label>
          <select
            id="cert-type"
            className="flex h-11 w-full min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 hover:border-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2"
            {...register('cert_type')}
          >
            {CERT_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {t(`certificates.type.${ct}`)}
              </option>
            ))}
          </select>
        </div>

        <Input
          label={t('addCert.issuedAtLabel')}
          type="date"
          required
          error={errors.issued_at ? t('addCert.validation.issuedAtInvalid') : undefined}
          {...register('issued_at')}
        />
        <Input
          label={t('addCert.fingerprintLabel')}
          placeholder={t('addCert.fingerprintPlaceholder')}
          autoComplete="off"
          {...register('fingerprint')}
        />

        <div
          className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
          role="note"
        >
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{t('certificates.unverifiedNote')}</span>
        </div>

        <div className="flex gap-2 justify-end pt-1">
          <Button type="button" variant="outline" onClick={close} disabled={isSubmitting}>
            {t('addCert.cancel')}
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? t('addCert.saving') : t('addCert.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
