import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { translateSupabaseError } from './errorTranslator';

const resetSchema = z
  .object({
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'passwords_dont_match',
    path: ['confirmPassword'],
  });

type ResetFormData = z.infer<typeof resetSchema>;

/**
 * Landing page for the Supabase recovery link (detectSessionInUrl
 * establishes a recovery session automatically). If no session is
 * present the link is expired/invalid and we say so honestly.
 */
export function ResetPasswordForm() {
  const { t } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasSession(Boolean(session));
    });
  }, []);

  const form = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  const handleUpdatePassword = async (data: ResetFormData) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (updateError) {
        setError(translateSupabaseError(updateError, t));
        return;
      }

      setUpdated(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? translateSupabaseError(err, t)
          : t('auth:errors.auth_generic');
      setError(message);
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
            <LockKeyhole className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('auth:reset.title')}</h1>
        </div>

        {/* Error banner */}
        {error && (
          <div
            className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-[#b00020]"
            role="alert"
            tabIndex={-1}
            ref={(el) => el?.focus()}
          >
            {error}
          </div>
        )}

        {hasSession === null && (
          <p className="text-center text-sm text-gray-500" role="status">
            {t('common:loading')}
          </p>
        )}

        {hasSession === false && (
          <div className="space-y-4 text-center" role="alert">
            <p className="text-sm text-gray-700">{t('auth:reset.invalid_link')}</p>
            <Link
              to="/forgot-password"
              className="inline-block text-[#0050b3] font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded min-h-[44px] leading-[44px]"
            >
              {t('auth:reset.title')}
            </Link>
          </div>
        )}

        {hasSession && updated && (
          <div className="space-y-4 text-center" role="status" aria-live="polite">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full">
              <CheckCircle2 className="h-6 w-6 text-green-700" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('auth:reset.success')}</h2>
            <p className="text-sm text-gray-600">{t('auth:reset.success_hint')}</p>
            <Button type="button" className="w-full" onClick={() => navigate('/dashboard', { replace: true })}>
              {t('common:continue')}
            </Button>
          </div>
        )}

        {hasSession && !updated && (
          <form onSubmit={form.handleSubmit(handleUpdatePassword)} className="space-y-4" noValidate>
            <div className="relative">
              <Input
                label={t('auth:reset.new_password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                error={
                  form.formState.errors.password
                    ? t('auth:errors.password_too_short')
                    : undefined
                }
                {...form.register('password')}
              />
              <button
                type="button"
                className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600 min-h-[44px] min-w-[44px] inline-flex items-center justify-center -mr-3"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t('common:hide') : t('common:show')}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            <Input
              label={t('auth:confirm_password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              error={
                form.formState.errors.confirmPassword
                  ? t('auth:errors.passwords_dont_match')
                  : undefined
              }
              {...form.register('confirmPassword')}
            />
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
              {t('auth:reset.update_password')}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
