/**
 * ReauthDialog — real identity confirmation before granting/accepting access to
 * sensitive scopes (medical / financial / full). Verifies the current user's
 * password via signInWithPassword (see multiAccountApi.reauthenticateWithPassword).
 * On success it calls onConfirmed so the caller can perform the gated action.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { reauthenticateWithPassword } from '../lib/multiAccountApi';

interface ReauthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called only after the password is verified. */
  onConfirmed: () => void;
}

export function ReauthDialog({ isOpen, onClose, onConfirmed }: ReauthDialogProps) {
  const { t } = useTranslation('multi-account');
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setPassword('');
    setError(null);
    setChecking(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleConfirm = async () => {
    if (!password) return;
    setChecking(true);
    setError(null);
    const res = await reauthenticateWithPassword(password);
    setChecking(false);
    if (res.ok) {
      reset();
      onConfirmed();
      return;
    }
    if (res.unsupported) {
      setError(t('reauth.unsupported'));
    } else if (res.error) {
      setError(t('reauth.wrong'));
    } else {
      setError(t('reauth.error'));
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title={t('reauth.title')}
      description={t('reauth.description')}
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <span>{t('reauth.description')}</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleConfirm();
          }}
          className="space-y-4"
        >
          <Input
            type="password"
            label={t('reauth.passwordLabel')}
            placeholder={t('reauth.passwordPlaceholder')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            error={error ?? undefined}
            required
          />
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={handleClose}>
              {t('reauth.cancel')}
            </Button>
            <Button type="submit" isLoading={checking} disabled={!password || checking}>
              {checking ? t('reauth.confirming') : t('reauth.confirm')}
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
