import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowRight, MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { translateSupabaseError } from './errorTranslator';

const forgotSchema = z.object({
  email: z.string().email(),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm() {
  const { t } = useTranslation(['auth', 'common']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const handleSendLink = async (data: ForgotFormData) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        data.email,
        { redirectTo: `${window.location.origin}/reset-password` },
      );

      if (resetError) {
        setError(translateSupabaseError(resetError, t));
        return;
      }

      setSentTo(data.email);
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
            <KeyRound className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('auth:reset.title')}</h1>
          {!sentTo && (
            <p className="mt-2 text-sm text-gray-600">{t('auth:reset.description')}</p>
          )}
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

        {sentTo ? (
          <div className="space-y-4 text-center" role="status" aria-live="polite">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full">
              <MailCheck className="h-6 w-6 text-green-700" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('auth:reset.email_sent')}
            </h2>
            <p className="text-sm text-gray-600">
              {t('auth:reset.email_sent_hint', { email: sentTo })}
            </p>
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(handleSendLink)} className="space-y-4" noValidate>
            <Input
              label={t('auth:email')}
              type="email"
              autoComplete="email"
              placeholder="example@mail.com"
              error={form.formState.errors.email ? t('auth:errors.invalid_email') : undefined}
              {...form.register('email')}
            />
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
              {t('auth:reset.send_link')}
              {!isLoading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </Button>
          </form>
        )}

        {/* Back to sign in */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <Link
            to="/sign-in"
            className="text-[#0050b3] font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
          >
            {t('auth:reset.back_to_sign_in')}
          </Link>
        </div>
      </div>
    </div>
  );
}
