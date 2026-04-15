import type { AuthError } from '@supabase/supabase-js';
import type { TFunction } from 'i18next';

/**
 * Translates raw Supabase auth error messages into user-friendly i18n keys.
 * NEVER exposes raw error strings to the user.
 */
export function translateSupabaseError(
  error: AuthError | Error,
  t: TFunction,
): string {
  const msg = error.message.toLowerCase();

  if (msg.includes('already registered') || msg.includes('already exists') || msg.includes('user already registered')) {
    return t('auth:errors.email_already_registered');
  }
  if (msg.includes('email not confirmed')) {
    return t('auth:errors.email_not_confirmed');
  }
  if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
    return t('auth:errors.invalid_credentials');
  }
  if (msg.includes('rate limit') || msg.includes('you can only request this after')) {
    // Extract seconds if present
    const match = msg.match(/after (\d+) seconds/);
    const seconds = match ? match[1] : '60';
    return t('auth:errors.rate_limited', { seconds });
  }
  if (msg.includes('password') && (msg.includes('weak') || msg.includes('short'))) {
    return t('auth:errors.password_too_weak');
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return t('auth:errors.network');
  }

  // Fallback: log for debugging, show generic to user
  if (import.meta.env.DEV) {
    console.error('[Auth] Untranslated error:', error.message);
  }
  return t('auth:errors.auth_generic');
}
