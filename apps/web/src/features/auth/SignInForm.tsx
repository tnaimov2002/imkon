import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, Eye, EyeOff, ArrowRight, LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { translateSupabaseError } from './errorTranslator';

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
  const navigate = useNavigate();
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEmailNotConfirmed, setIsEmailNotConfirmed] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
  });

  const handleEmailSignIn = async (data: EmailFormData) => {
    if (isLoading) return; // Guard against double-submit
    setIsLoading(true);
    setError(null);
    setIsEmailNotConfirmed(false);

    try {
      if (import.meta.env.DEV) {
        console.log('[SignIn] Attempting email sign-in');
      }

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        if (import.meta.env.DEV) {
          console.error('[SignIn] Error:', authError.message, authError.status);
        }

        // Specific handling for unconfirmed email
        if (authError.message.toLowerCase().includes('email not confirmed')) {
          setIsEmailNotConfirmed(true);
          setError(t('auth:errors.email_not_confirmed'));
          return;
        }

        setError(translateSupabaseError(authError, t));
        return;
      }

      if (!authData.session) {
        setError(t('auth:errors.auth_generic'));
        return;
      }

      if (import.meta.env.DEV) {
        console.log('[SignIn] Success, navigating to dashboard');
      }

      // Success — navigate to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error
          ? translateSupabaseError(err, t)
          : t('auth:errors.auth_generic');
      setError(message);
      if (import.meta.env.DEV) {
        console.error('[SignIn] Unexpected error:', err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    const email = emailForm.getValues('email');
    if (!email) return;

    setIsLoading(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (resendError) {
        setError(translateSupabaseError(resendError, t));
      } else {
        // Redirect to check-email screen
        navigate(`/auth/check-email?email=${encodeURIComponent(email)}`);
      }
    } catch {
      setError(t('auth:errors.auth_generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneSignIn = async (data: PhoneFormData) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        phone: data.phone,
      });
      if (authError) {
        setError(translateSupabaseError(authError, t));
      } else {
        setOtpSent(true);
      }
    } catch {
      setError(t('auth:errors.auth_generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const phone = phoneForm.getValues('phone');
      const { data: authData, error: authError } = await supabase.auth.verifyOtp({
        phone,
        token: otpValue,
        type: 'sms',
      });
      if (authError) {
        setError(translateSupabaseError(authError, t));
      } else if (authData.session) {
        navigate('/dashboard', { replace: true });
      }
    } catch {
      setError(t('auth:errors.auth_generic'));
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
              setIsEmailNotConfirmed(false);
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
              setIsEmailNotConfirmed(false);
            }}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {t('auth:phone')}
          </button>
        </div>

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
            <div>
              <span>{error}</span>
              {/* Show resend confirmation link for unconfirmed email */}
              {isEmailNotConfirmed && (
                <button
                  type="button"
                  className="block mt-2 text-[#0050b3] font-medium hover:underline min-h-[44px]"
                  onClick={handleResendConfirmation}
                >
                  {t('auth:errors.resend_confirmation')}
                </button>
              )}
            </div>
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
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
              {t('auth:sign_in')}
              {!isLoading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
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
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
              {t('auth:verify_phone')}
              {!isLoading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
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
              disabled={isLoading}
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
