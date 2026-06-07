import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, UserPlus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { translateSupabaseError } from './errorTranslator';

const STEPS = ['account', 'profile', 'consent'] as const;
type Step = (typeof STEPS)[number];

const accountSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
    accountType: z.enum([
      'pwd',
      'employer',
      'instructor',
      'doctor',
      'volunteer',
      'sponsor',
      'guardian',
    ]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
  });

const profileSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'prefer_not_to_say']).optional(),
  region: z.string().optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;
type ProfileFormData = z.infer<typeof profileSchema>;

export function SignUpFlow() {
  const { t, i18n } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>('account');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [accountData, setAccountData] = useState<AccountFormData | null>(null);

  const accountForm = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: { accountType: 'pwd' },
  });

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  const stepIndex = STEPS.indexOf(currentStep);

  const accountTypeOptions: SelectOption[] = [
    { value: 'pwd', label: t('auth:account_types.pwd') },
    { value: 'employer', label: t('auth:account_types.employer') },
    { value: 'instructor', label: t('auth:account_types.instructor') },
    { value: 'doctor', label: t('auth:account_types.doctor') },
    { value: 'volunteer', label: t('auth:account_types.volunteer') },
    { value: 'sponsor', label: t('auth:account_types.sponsor') },
    { value: 'guardian', label: t('auth:account_types.guardian') },
  ];

  const genderOptions: SelectOption[] = [
    { value: 'male', label: t('auth:gender_male') },
    { value: 'female', label: t('auth:gender_female') },
    { value: 'prefer_not_to_say', label: t('auth:gender_prefer_not') },
  ];

  const regionOptions: SelectOption[] = [
    { value: 'tashkent_city', label: t('auth:regions.tashkent_city') },
    { value: 'tashkent_region', label: t('auth:regions.tashkent_region') },
    { value: 'andijan', label: t('auth:regions.andijan') },
    { value: 'bukhara', label: t('auth:regions.bukhara') },
    { value: 'fergana', label: t('auth:regions.fergana') },
    { value: 'jizzakh', label: t('auth:regions.jizzakh') },
    { value: 'khorezm', label: t('auth:regions.khorezm') },
    { value: 'namangan', label: t('auth:regions.namangan') },
    { value: 'navoiy', label: t('auth:regions.navoiy') },
    { value: 'kashkadarya', label: t('auth:regions.kashkadarya') },
    { value: 'samarkand', label: t('auth:regions.samarkand') },
    { value: 'syrdarya', label: t('auth:regions.syrdarya') },
    { value: 'surkhandarya', label: t('auth:regions.surkhandarya') },
    { value: 'karakalpakstan', label: t('auth:regions.karakalpakstan') },
  ];

  const handleAccountSubmit = (data: AccountFormData) => {
    setAccountData(data);
    setCurrentStep('profile');
  };

  const handleProfileSubmit = () => {
    setCurrentStep('consent');
  };

  const handleFinalSubmit = async () => {
    if (!consent || !accountData || isLoading) return;
    setIsLoading(true);
    setError(null);
    setStatus(null);

    try {
      const profileData = profileForm.getValues();

      if (import.meta.env.DEV) {
        console.log('[SignUp] Starting signup');
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: accountData.email,
        password: accountData.password,
        options: {
          data: {
            full_name: profileData.fullName,
            account_type: accountData.accountType,
            phone: profileData.phone,
            date_of_birth: profileData.dateOfBirth,
            gender: profileData.gender,
            region: profileData.region,
            preferred_language: i18n.language,
          },
        },
      });

      if (signUpError) {
        if (import.meta.env.DEV) {
          console.error('[SignUp] Error:', signUpError.message);
        }
        setError(translateSupabaseError(signUpError, t));
        return;
      }

      if (!data.user) {
        setError(t('auth:errors.auth_generic'));
        return;
      }

      // User is auto-confirmed — session should be available immediately
      if (!data.session) {
        // Defensive fallback: if session somehow missing, sign in explicitly
        if (import.meta.env.DEV) {
          console.warn('[SignUp] No session returned, attempting explicit sign-in');
        }
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: accountData.email,
          password: accountData.password,
        });
        if (signInError) {
          if (import.meta.env.DEV) {
            console.error('[SignUp] Fallback sign-in failed:', signInError.message);
          }
          setError(translateSupabaseError(signInError, t));
          return;
        }
      }

      if (import.meta.env.DEV) {
        console.log('[SignUp] Success, navigating to dashboard');
      }

      // Announce success to assistive tech and surface a confirmation toast.
      setStatus(t('auth:errors.signup_success'));
      toast.success(t('auth:errors.signup_success'));

      // Navigate immediately to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? translateSupabaseError(err, t)
          : t('auth:errors.auth_generic');
      setError(message);
      if (import.meta.env.DEV) {
        console.error('[SignUp] Unexpected error:', err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#0050b3] rounded-xl mb-4">
            <UserPlus className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('auth:sign_up')}</h1>
        </div>

        {/* Step indicator */}
        <nav aria-label={t('auth:sign_up_steps')} className="mb-8">
          <ol className="flex items-center justify-center gap-2">
            {STEPS.map((step, i) => {
              const isActive = i === stepIndex;
              const isComplete = i < stepIndex;
              const stepLabel =
                step === 'account'
                  ? t('auth:step_account')
                  : step === 'profile'
                    ? t('auth:step_profile')
                    : t('auth:step_consent');
              return (
                <li
                  key={step}
                  className="flex items-center gap-2"
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                      isComplete
                        ? 'bg-[#006633] text-white'
                        : isActive
                          ? 'bg-[#0050b3] text-white'
                          : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {isComplete ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      isActive ? 'text-[#0050b3]' : 'text-gray-400'
                    }`}
                  >
                    {stepLabel}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span className="w-6 h-0.5 bg-gray-200 mx-1" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Error banner */}
        {error && (
          <div
            className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-[#b00020] flex items-start gap-2"
            role="alert"
            tabIndex={-1}
            ref={(el) => el?.focus()}
          >
            <svg
              className="h-5 w-5 flex-shrink-0 mt-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Polite status announcements for assistive technology */}
        <div role="status" aria-live="polite" className="sr-only">
          {status}
        </div>

        {/* Step 1: Account */}
        {currentStep === 'account' && (
          <form
            onSubmit={accountForm.handleSubmit(handleAccountSubmit)}
            className="space-y-4"
            noValidate
          >
            <Input
              label={t('auth:email')}
              type="email"
              autoComplete="email"
              required
              error={
                accountForm.formState.errors.email
                  ? t('auth:errors.invalid_email')
                  : undefined
              }
              {...accountForm.register('email')}
            />
            <Input
              label={t('auth:password')}
              type="password"
              autoComplete="new-password"
              required
              error={
                accountForm.formState.errors.password
                  ? t('auth:errors.password_too_short')
                  : undefined
              }
              {...accountForm.register('password')}
            />
            <Input
              label={t('auth:confirm_password')}
              type="password"
              autoComplete="new-password"
              required
              error={
                accountForm.formState.errors.confirmPassword
                  ? t('auth:errors.passwords_dont_match')
                  : undefined
              }
              {...accountForm.register('confirmPassword')}
            />
            <Select
              label={t('auth:account_type')}
              options={accountTypeOptions}
              required
              {...accountForm.register('accountType')}
            />
            <Button type="submit" className="w-full">
              {t('common:next')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}

        {/* Step 2: Profile */}
        {currentStep === 'profile' && (
          <form
            onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
            className="space-y-4"
            noValidate
          >
            <Input
              label={t('auth:full_name')}
              type="text"
              autoComplete="name"
              required
              error={
                profileForm.formState.errors.fullName
                  ? t('auth:errors.required_field')
                  : undefined
              }
              {...profileForm.register('fullName')}
            />
            <Input
              label={t('auth:phone')}
              type="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              {...profileForm.register('phone')}
            />
            <Input
              label={t('auth:date_of_birth')}
              type="date"
              {...profileForm.register('dateOfBirth')}
            />
            <Select
              label={t('auth:gender')}
              options={genderOptions}
              placeholder="—"
              {...profileForm.register('gender')}
            />
            <Select
              label={t('auth:region')}
              options={regionOptions}
              placeholder={t('auth:region_placeholder')}
              defaultValue=""
              {...profileForm.register('region')}
            />
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setCurrentStep('account')}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t('common:back')}
              </Button>
              <Button type="submit" className="flex-1">
                {t('common:next')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: Consent */}
        {currentStep === 'consent' && (
          <div className="space-y-6">
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                {t('auth:consent_title')}
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                {t('auth:consent_text')}
              </p>
            </div>
            <label className="flex items-start gap-3 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-5 w-5 min-w-[20px] rounded border-gray-300 text-[#0050b3] focus:ring-[#ff6b00]"
                required
              />
              <span className="text-sm text-gray-700">{t('auth:i_agree')}</span>
            </label>
            {!consent && (
              <p className="text-sm text-[#8a4d00]">{t('auth:consent_required')}</p>
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setCurrentStep('profile')}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t('common:back')}
              </Button>
              <Button
                type="button"
                className="flex-1"
                disabled={!consent || isLoading}
                isLoading={isLoading}
                onClick={handleFinalSubmit}
                aria-disabled={!consent || isLoading}
              >
                {isLoading ? t('auth:errors.signup_creating') : t('auth:sign_up')}
                {!isLoading && <Check className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </div>
          </div>
        )}

        {/* Sign in link */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <a
            href="/sign-in"
            className="text-[#0050b3] font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
          >
            {t('auth:sign_in')}
          </a>
        </div>
      </div>
    </div>
  );
}
