import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, Link } from 'react-router-dom';
import { MailCheck, RefreshCw, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';

const RESEND_COOLDOWN_SECONDS = 60;

export function CheckEmailScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleResend = useCallback(async () => {
    if (!email || resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError(null);
    setResendSuccess(false);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (resendError) {
        setError(t('auth:errors.auth_generic'));
        if (import.meta.env.DEV) {
          console.error('[Auth] Resend error:', resendError.message);
        }
      } else {
        setResendSuccess(true);
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      }
    } catch {
      setError(t('auth:errors.auth_generic'));
    } finally {
      setIsResending(false);
    }
  }, [email, resendCooldown, isResending, t]);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#006633]/10 rounded-full mb-6">
          <MailCheck className="h-8 w-8 text-[#006633]" aria-hidden="true" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          {t('auth:errors.check_email_title')}
        </h1>

        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed mb-2">
          {t('auth:errors.check_email_description', { email })}
        </p>

        {email && (
          <p className="text-base font-semibold text-gray-900 mb-6 break-all">
            {email}
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-[#b00020]" role="alert">
            {error}
          </div>
        )}

        {/* Success */}
        {resendSuccess && (
          <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-[#006633]" role="status">
            {t('auth:errors.check_email_description', { email })}
          </div>
        )}

        {/* Resend button */}
        <div className="space-y-3 mb-6">
          <Button
            className="w-full"
            variant="outline"
            disabled={resendCooldown > 0}
            isLoading={isResending}
            onClick={handleResend}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {resendCooldown > 0
              ? t('auth:errors.resend_in', { seconds: resendCooldown })
              : t('auth:errors.resend_confirmation')
            }
          </Button>
        </div>

        {/* Navigation links */}
        <div className="space-y-2 text-sm">
          <Link
            to="/sign-up"
            className="flex items-center justify-center gap-2 text-[#0050b3] font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded min-h-[44px]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('auth:errors.wrong_email')}
          </Link>
          <Link
            to="/sign-in"
            className="flex items-center justify-center text-gray-500 hover:text-gray-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded min-h-[44px]"
          >
            {t('auth:sign_in')}
          </Link>
        </div>
      </div>
    </div>
  );
}
