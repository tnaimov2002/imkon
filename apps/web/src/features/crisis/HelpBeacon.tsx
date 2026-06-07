import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Siren, Phone, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthProvider';
import { toast } from 'sonner';
import {
  dispatchBeacon,
  getCurrentPosition,
  NATIONAL_NUMBERS,
  type Coords,
} from './crisisApi';
import { useReducedMotion } from './useReducedMotion';

type BeaconStatus =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'sending' }
  | { kind: 'success'; requestId: string; hadLocation: boolean }
  | { kind: 'error' };

/** National emergency numbers shown as a fallback (always available). */
function NationalNumbers() {
  const { t } = useTranslation('crisis');
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 list-none p-0">
      {NATIONAL_NUMBERS.map((n) => (
        <li key={n.number}>
          <a
            href={`tel:${n.number}`}
            className="flex items-center gap-3 p-3 rounded-lg bg-red-50 text-red-800 font-medium min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b00020] focus-visible:ring-offset-2 hover:bg-red-100"
          >
            <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="font-bold tabular-nums">{n.number}</span>
            <span className="text-sm">{t(`beacon.numbers.${n.key}`)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function HelpBeacon() {
  const { t } = useTranslation('crisis');
  const { user } = useAuth();
  const reducedMotion = useReducedMotion();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [status, setStatus] = useState<BeaconStatus>({ kind: 'idle' });
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isBusy = status.kind === 'locating' || status.kind === 'sending';

  const openConfirm = useCallback(() => {
    if (!user?.id) {
      // Honest: cannot dispatch without an authenticated identity.
      toast.error(t('beacon.authRequired'));
      setStatus({ kind: 'error' });
      return;
    }
    setConfirmOpen(true);
  }, [user?.id, t]);

  const runDispatch = useCallback(async () => {
    setConfirmOpen(false);

    // 1. Capture location (graceful on denial / unsupported).
    setStatus({ kind: 'locating' });
    let coords: Coords | null = null;
    try {
      coords = await getCurrentPosition();
    } catch {
      coords = null;
    }
    if (!coords) {
      toast.message(t('beacon.locationDenied'));
    }

    // 2. Dispatch the real request via RPC.
    setStatus({ kind: 'sending' });
    const toastId = toast.loading(t('beacon.sending'));
    try {
      const requestId = await dispatchBeacon({
        description:
          'Emergency help requested from Crisis Response page (HelpBeacon).',
        coords,
      });
      toast.success(t('beacon.successTitle'), { id: toastId });
      setStatus({ kind: 'success', requestId, hadLocation: Boolean(coords) });
    } catch (err) {
      // Honest failure: never claim success.
      const message = err instanceof Error ? err.message : 'dispatch failed';
      toast.error(t('beacon.errorTitle'), { id: toastId, description: message });
      setStatus({ kind: 'error' });
    }
  }, [t]);

  return (
    <Card>
      <CardContent className="py-6">
        <div className="text-center">
          <button
            ref={triggerRef}
            type="button"
            onClick={openConfirm}
            disabled={isBusy}
            aria-label={t('beacon.buttonLabel')}
            className={cn(
              'w-28 h-28 rounded-full mx-auto flex items-center justify-center text-white shadow-xl',
              'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b00020] focus-visible:ring-offset-2',
              'bg-[#b00020] hover:bg-[#8e001a] active:bg-[#6d0014]',
              'disabled:opacity-70 disabled:cursor-wait',
              // Pulse only when not reduced-motion and not busy.
              !reducedMotion && status.kind === 'idle' && 'motion-safe:animate-pulse',
            )}
          >
            {isBusy ? (
              <Loader2 className="h-12 w-12 motion-safe:animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Siren className="h-12 w-12" aria-hidden="true" />
            )}
          </button>

          <p className="font-semibold mt-3 text-lg" style={{ color: 'var(--theme-text)' }}>
            {t('beacon.title')}
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>
            {t('beacon.idleHint')}
          </p>

          {/* Live status region — assertive for an emergency confirmation. */}
          <div role="status" aria-live="assertive" aria-atomic="true" className="mt-4">
            {status.kind === 'locating' && (
              <p className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('beacon.locating')}
              </p>
            )}
            {status.kind === 'sending' && (
              <p className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('beacon.sending')}
              </p>
            )}
            {status.kind === 'success' && (
              <div className="rounded-xl border-2 border-green-300 bg-green-50 p-4 text-left">
                <div className="flex items-center gap-2 text-green-800 font-semibold">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t('beacon.successTitle')}</span>
                </div>
                <p className="text-sm text-green-900 mt-1">
                  {status.hadLocation
                    ? t('beacon.successWithLocation', { id: status.requestId })
                    : t('beacon.successNoLocation', { id: status.requestId })}
                </p>
              </div>
            )}
            {status.kind === 'error' && (
              <div className="rounded-xl border-2 border-red-300 bg-red-50 p-4 text-left" role="alert">
                <div className="flex items-center gap-2 text-red-800 font-semibold">
                  <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t('beacon.errorTitle')}</span>
                </div>
                <p className="text-sm text-red-900 mt-1">{t('beacon.errorBody')}</p>
                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-3"
                  onClick={openConfirm}
                >
                  {t('beacon.retry')}
                </Button>
              </div>
            )}
          </div>

          {/* National numbers are ALWAYS shown after any attempt or on error. */}
          {(status.kind === 'success' || status.kind === 'error') && (
            <div className="mt-2">
              <p className="text-sm font-medium text-left" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('beacon.callNow')}
              </p>
              <NationalNumbers />
            </div>
          )}
        </div>
      </CardContent>

      <Dialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('beacon.confirmTitle')}
        description={t('beacon.confirmDescription')}
        size="md"
      >
        <div className="flex flex-col gap-3">
          <Button variant="destructive" onClick={runDispatch} className="w-full">
            <Siren className="h-5 w-5" aria-hidden="true" />
            {t('beacon.confirmSend')}
          </Button>
          <Button variant="outline" onClick={() => setConfirmOpen(false)} className="w-full">
            {t('beacon.confirmCancel')}
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}
