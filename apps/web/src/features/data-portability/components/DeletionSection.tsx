/**
 * DeletionSection — GDPR Article 17 (right to erasure). Inserting a
 * deletion_requests row IS the real action (confirm_by = +7 days cooling-off);
 * an operator processes it within the legal window. We never delete user data
 * client-side. Destructive submission is gated behind a focus-trapped, typed-
 * confirmation dialog. Pending requests render with a real cancel option.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, AlertTriangle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  fetchDeletionRequests,
  createDeletionRequest,
  cancelDeletionRequest,
  DATA_CATEGORY_KEYS,
  type DeletionRequestRow,
} from '../lib/dataPortabilityApi';

const COOLING_OFF_DAYS = 7;

interface DeletionSectionProps {
  userId: string;
  headingId: string;
}

type DeleteScope = 'account' | 'data_category';

export function DeletionSection({ userId, headingId }: DeletionSectionProps) {
  const { t, i18n } = useTranslation('data-portability');

  const [requests, setRequests] = useState<DeletionRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [scope, setScope] = useState<DeleteScope | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [reason, setReason] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const confirmWord = t('deletion.confirmWord');

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const res = await fetchDeletionRequests(userId);
    if (res.error && !res.backendMissing) setError(true);
    setRequests(res.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const pending = requests.filter((r) => r.status === 'pending' || r.status === 'confirmed' || r.status === 'processing');

  const toggleCategory = (key: string) => {
    setCategories((prev) => (prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]));
  };

  const openConfirm = () => {
    if (scope === 'data_category' && categories.length === 0) {
      toast.error(t('deletion.selectCategories'));
      return;
    }
    setConfirmText('');
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!scope) return;
    setSubmitting(true);
    const res = await createDeletionRequest(userId, {
      scope,
      data_categories: scope === 'data_category' ? categories : [],
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
    setSubmitting(false);
    if (res.data) {
      toast.success(t('deletion.submitted'));
      setDialogOpen(false);
      setScope(null);
      setCategories([]);
      setReason('');
      void load();
    } else {
      toast.error(res.error ?? t('deletion.submitError'));
    }
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    const res = await cancelDeletionRequest(id);
    setCancellingId(null);
    if (res.ok) {
      toast.success(t('deletion.cancelled'));
      void load();
    } else {
      toast.error(res.error ?? t('deletion.cancelError'));
    }
  };

  const fmtDate = (iso: string): string => new Date(iso).toLocaleDateString(i18n.language);

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-50">
            <Trash2 className="h-5 w-5 text-red-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('deletion.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('deletion.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Pending requests (real, cancellable) */}
        {loading && <Skeleton className="h-20 mb-4" label={t('common.loading')} />}
        {!loading && error && (
          <div role="alert" className="text-center py-4 mb-4">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('deletion.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('common.retry')}</Button>
          </div>
        )}
        {!loading && !error && pending.length > 0 && (
          <ul className="space-y-2 mb-4 list-none m-0 p-0">
            {pending.map((req) => (
              <li key={req.id} className="p-3 rounded-xl border border-amber-300 bg-amber-50">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-amber-900">{t('deletion.pendingTitle')}</span>
                      <Badge variant="warning" size="sm">
                        {req.scope === 'account' ? t('deletion.scopeAccount') : t('deletion.scopeCategory')}
                      </Badge>
                    </div>
                    <p className="text-xs text-amber-800 mt-1">
                      {t('deletion.pendingBody', { requested: fmtDate(req.requested_at), confirmBy: fmtDate(req.confirm_by) })}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    isLoading={cancellingId === req.id}
                    onClick={() => void handleCancel(req.id)}
                  >
                    {cancellingId === req.id ? t('deletion.cancelling') : t('deletion.cancel')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Scope selection */}
        <fieldset className="space-y-3 border-0 p-0 m-0">
          <legend className="sr-only">{t('deletion.title')}</legend>
          {(['data_category', 'account'] as DeleteScope[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setScope(opt)}
              aria-pressed={scope === opt}
              className={cn(
                'w-full p-4 rounded-xl border text-left transition-all min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                scope === opt && 'ring-2 ring-red-400 border-red-200',
              )}
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`deletion.options.${opt}.label`)}</span>
              <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`deletion.options.${opt}.desc`)}</span>
            </button>
          ))}
        </fieldset>

        {scope === 'data_category' && (
          <div className="mt-3">
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text)' }}>{t('deletion.chooseCategories')}</p>
            <div className="grid grid-cols-2 gap-2">
              {DATA_CATEGORY_KEYS.filter((k) => k !== 'exports').map((key) => {
                const selected = categories.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleCategory(key)}
                    aria-pressed={selected}
                    className={cn('p-2 rounded-lg border text-left text-xs min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]', selected && 'ring-2 ring-red-400')}
                    style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                  >
                    <span style={{ color: 'var(--theme-text)' }}>{t(`category.${key}.label`)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {scope && (
          <div className="mt-3">
            <Textarea
              label={t('deletion.reasonLabel')}
              placeholder={t('deletion.reasonPlaceholder')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
              rows={3}
            />
          </div>
        )}

        {/* Rules notice */}
        <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs text-amber-800">
              <p className="font-medium mb-1">{t('deletion.rules.title')}</p>
              <ul className="space-y-0.5 list-disc list-inside">
                <li>{t('deletion.rules.coolingOff', { days: COOLING_OFF_DAYS })}</li>
                <li>{t('deletion.rules.operator')}</li>
                <li>{t('deletion.rules.retention')}</li>
                <li>{t('deletion.rules.exportFirst')}</li>
              </ul>
            </div>
          </div>
        </div>

        {scope && (
          <Button variant="destructive" className="mt-3 w-full" onClick={openConfirm}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('deletion.start')}
          </Button>
        )}
      </CardContent>

      <Dialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={t('deletion.confirmTitle')}
        description={t('deletion.confirmDescription', { word: confirmWord })}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label={t('deletion.confirmInputLabel', { word: confirmWord })}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{t('deletion.confirmCancel')}</Button>
            <Button
              variant="destructive"
              isLoading={submitting}
              disabled={confirmText.trim() !== confirmWord || submitting}
              onClick={handleSubmit}
            >
              {t('deletion.confirmCta')}
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
