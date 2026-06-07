import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Save, X } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchProfileData,
  saveProfileData,
  profileFormSchema,
  type ProfileFormInput,
  type DocUserProfileData,
} from './documentsApi';

interface Props {
  onSaved: (profile: DocUserProfileData) => void;
  onCancel: () => void;
}

const PERSONAL_FIELDS = ['full_name', 'pinfl', 'birth_date', 'address', 'phone', 'bank_account'] as const;
const DISABILITY_FIELDS = ['disability_group', 'vtek_certificate_no'] as const;

/**
 * Editable reusable-profile form. Persists to doc_user_profile_data (upsert) so
 * future form prefill is REAL — no hardcoded PII anywhere.
 */
export function ProfileDataForm({ onSaved, onCancel }: Props) {
  const { t } = useTranslation('documents');
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { personal_info: {}, disability_info: {} },
  });

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      const { data } = await fetchProfileData(user.id);
      if (cancelled) return;
      if (data) {
        reset({
          personal_info: (data.personal_info ?? {}) as ProfileFormInput['personal_info'],
          disability_info: (data.disability_info ?? {}) as ProfileFormInput['disability_info'],
        });
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user?.id, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    const { data, error } = await saveProfileData(user.id, values);
    if (error || !data) {
      toast.error(t('profile.saveError'));
      return;
    }
    toast.success(t('profile.saveSuccess'));
    onSaved(data);
  });

  if (loading) {
    return (
      <div>
        {[0, 1, 2, 3].map((n) => <div key={n} className="doc-skel" style={{ height: 64, marginBottom: '0.75rem' }} aria-hidden="true" />)}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '1rem' }}>{t('profile.intro')}</p>

      <h3 style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.5rem' }}>{t('profile.personalSection')}</h3>
      {PERSONAL_FIELDS.map((key) => (
        <div className="doc-field-group" key={key}>
          <label htmlFor={`profile-${key}`}>{t(`fields.${key}`, { defaultValue: key })}</label>
          <input
            id={`profile-${key}`}
            className="doc-input"
            type={key === 'birth_date' ? 'date' : 'text'}
            inputMode={key === 'pinfl' ? 'numeric' : undefined}
            {...register(`personal_info.${key}` as const)}
          />
        </div>
      ))}

      <h3 style={{ fontWeight: 700, fontSize: '0.88rem', margin: '1rem 0 0.5rem' }}>{t('profile.disabilitySection')}</h3>
      {DISABILITY_FIELDS.map((key) => (
        <div className="doc-field-group" key={key}>
          <label htmlFor={`profile-${key}`}>{t(`fields.${key}`, { defaultValue: key })}</label>
          <input
            id={`profile-${key}`}
            className="doc-input"
            {...register(`disability_info.${key}` as const)}
          />
        </div>
      ))}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
        <button type="submit" className="doc-btn doc-btn-primary" disabled={isSubmitting} style={{ flex: 1 }}>
          <Save size={14} aria-hidden="true" /> {isSubmitting ? t('common.saving') : t('profile.save')}
        </button>
        <button type="button" className="doc-btn doc-btn-outline" onClick={onCancel} disabled={isSubmitting}>
          <X size={14} aria-hidden="true" /> {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
