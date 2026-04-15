import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Eye, EyeOff, ArrowRight, LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type AuthMethod = 'email' | 'phone';

const emailSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const phoneSchema = z.object({
  phone: z.string().min(9).max(15),
});

type EmailFormData = z.infer<typeof emailSchema>;
type PhoneFormData = z.infer<typeof phoneSchema>;

export function SignInForm() {
  const { t } = useTranslation(['auth', 'common']);
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
  });

  const handleEmailSignIn = async (data: EmailFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (authError) {
        setError(t('auth:errors.sign_in_failed'));
      }
    } catch {
      setError(t('auth:errors.sign_in_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneSignIn = async (data: PhoneFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        phone: data.phone,
      });
      if (authError) {
        setError(t('auth:errors.sign_in_failed'));
      } else {
        setOtpSent(true);
      }
    } catch {
      setError(t('auth:errors.sign_in_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const phone = phoneForm.getValues('phone');
      const { error: authError } = await supabase.auth.verifyOtp({
        phone,
        token: otpValue,
        type: 'sms',
      });
      if (authError) {
        setError(t('auth:errors.sign_in_failed'));
      }
    } catch {
      setError(t('auth:errors.sign_in_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#0050b3] rounded-xl mb-4">
            <LogIn className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('auth:sign_in')}</h1>
        </div>

        {/* Auth method tabs */}
        <div className="flex rounded-lg bg-gray-100 p-1 mb-6" role="tablist" aria-label={t('auth:sign_in')}>
          <button
            role="tab"
            aria-selected={authMethod === 'email'}
            className={`flex-1 flex items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-colors min-h-[44px] ${
              authMethod === 'email'
                ? 'bg-white text-[#0050b3] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => {
              setAuthMethod('email');
              setOtpSent(false);
              setError(null);
            }}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {t('auth:email')}
          </button>
          <button
            role="tab"
            aria-selected={authMethod === 'phone'}
            className={`flex-1 flex items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-colors min-h-[44px] ${
              authMethod === 'phone'
                ? 'bg-white text-[#0050b3] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => {
              setAuthMethod('phone');
              setError(null);
            }}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {t('auth:phone')}
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div
            className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-[#b00020]"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Email form */}
        {authMethod === 'email' && (
          <form
            onSubmit={emailForm.handleSubmit(handleEmailSignIn)}
            className="space-y-4"
            noValidate
          >
            <Input
              label={t('auth:email')}
              type="email"
              autoComplete="email"
              placeholder="example@mail.com"
              error={emailForm.formState.errors.email ? t('auth:errors.invalid_email') : undefined}
              {...emailForm.register('email')}
            />
            <div className="relative">
              <Input
                label={t('auth:password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                error={
                  emailForm.formState.errors.password
                    ? t('auth:errors.password_too_short')
                    : undefined
                }
                {...emailForm.register('password')}
              />
              <button
                type="button"
                className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600 min-h-[44px] min-w-[44px] inline-flex items-center justify-center -mr-3"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="text-right">
              <a
                href="/forgot-password"
                className="text-sm text-[#0050b3] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
              >
                {t('auth:forgot_password')}
              </a>
            </div>
            <Button type="submit" className="w-full" isLoading={isLoading}>
              {t('auth:sign_in')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}

        {/* Phone OTP form */}
        {authMethod === 'phone' && !otpSent && (
          <form
            onSubmit={phoneForm.handleSubmit(handlePhoneSignIn)}
            className="space-y-4"
            noValidate
          >
            <Input
              label={t('auth:phone')}
              type="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              error={phoneForm.formState.errors.phone ? t('auth:errors.invalid_phone') : undefined}
              {...phoneForm.register('phone')}
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              {t('auth:verify_phone')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}

        {/* OTP verification */}
        {authMethod === 'phone' && otpSent && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 text-center">
              {t('auth:otp_sent', { phone: phoneForm.getValues('phone') })}
            </p>
            <Input
              label={t('auth:enter_otp')}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              autoComplete="one-time-code"
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value)}
            />
            <Button
              type="button"
              className="w-full"
              isLoading={isLoading}
              onClick={handleVerifyOtp}
            >
              {t('common:confirm')}
            </Button>
            <button
              type="button"
              className="w-full text-sm text-[#0050b3] hover:underline min-h-[44px]"
              onClick={() => setOtpSent(false)}
            >
              {t('auth:resend_otp')}
            </button>
          </div>
        )}

        {/* Sign up link */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <a
            href="/sign-up"
            className="text-[#0050b3] font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
          >
            {t('auth:sign_up')}
          </a>
        </div>
      </div>
    </div>
  );
}
