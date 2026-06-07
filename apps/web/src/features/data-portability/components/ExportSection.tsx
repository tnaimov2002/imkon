/**
 * ExportSection — GDPR Article 20 (portability). A 3-step wizard that inserts a
 * REAL export_requests row, invokes the data-export edge function, polls the row
 * for status, and downloads the artifact via a short-lived signed URL. The prior
 * exports list is the real export_requests history. No fabricated success: every
 * status string reflects the persisted row, and an unconfigured backend surfaces
 * an honest pending/failed message.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Download, FileJson, FileSpreadsheet, FileText, CheckCircle2, ChevronRight,
  Clock, Loader2, AlertTriangle, Archive,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  createExportRequest,
  fetchExportRequests,
  fetchExportRequestById,
  getExportSignedUrl,
  DATA_CATEGORY_KEYS,
  EXPORT_FORMATS,
  EXPORT_SCOPE_KEYS,
  type ExportFormat,
  type ExportRequestRow,
} from '../lib/dataPortabilityApi';

type ExportScopeKey = (typeof EXPORT_SCOPE_KEYS)[number];
import { CATEGORY_ICONS } from './categoryMeta';

const FORMAT_ICONS: Record<ExportFormat, typeof FileJson> = {
  json: FileJson,
  csv: FileSpreadsheet,
  pdf: FileText,
};

const POLL_INTERVAL_MS = 3000;
const POLL_MAX_ATTEMPTS = 20;

interface ExportSectionProps {
  userId: string;
  exportHeadingId: string;
  historyHeadingId: string;
}

export function ExportSection({ userId, exportHeadingId, historyHeadingId }: ExportSectionProps) {
  const { t, i18n } = useTranslation('data-portability');

  const [step, setStep] = useState(1);
  const [scope, setScope] = useState<ExportScopeKey[]>(['all']);
  const [format, setFormat] = useState<ExportFormat>('json');
  const [submitting, setSubmitting] = useState(false);
  const [activeRequest, setActiveRequest] = useState<ExportRequestRow | null>(null);
  const [resultMessage, setResultMessage] = useState<string>('');

  const [history, setHistory] = useState<ExportRequestRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState(false);
  const pollRef = useRef<number | null>(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(false);
    const res = await fetchExportRequests(userId);
    if (res.error && !res.backendMissing) setHistoryError(true);
    setHistory(res.data);
    setHistoryLoading(false);
  }, [userId]);

  useEffect(() => {
    void loadHistory();
    return () => {
      if (pollRef.current) window.clearTimeout(pollRef.current);
    };
  }, [loadHistory]);

  const toggleCategory = (key: ExportScopeKey) => {
    setScope((prev) => {
      if (prev.includes('all')) return [key];
      if (prev.includes(key)) {
        const next = prev.filter((s) => s !== key);
        return next.length === 0 ? (['all'] as ExportScopeKey[]) : next;
      }
      return [...prev, key];
    });
  };

  const poll = useCallback(
    (id: string, attempt: number) => {
      pollRef.current = window.setTimeout(async () => {
        const row = await fetchExportRequestById(id);
        if (row) {
          setActiveRequest(row);
          if (row.status === 'ready' || row.status === 'failed' || row.status === 'expired') {
            void loadHistory();
            return;
          }
        }
        if (attempt < POLL_MAX_ATTEMPTS) {
          poll(id, attempt + 1);
        }
      }, POLL_INTERVAL_MS);
    },
    [loadHistory],
  );

  const handleSubmit = async () => {
    setSubmitting(true);
    setResultMessage('');
    const res = await createExportRequest(userId, { scope, format });
    setSubmitting(false);

    if (!res.id) {
      toast.error(res.error ?? t('export.failed'));
      return;
    }

    setStep(3);
    void loadHistory();

    // Fetch the freshly-created row for an accurate initial status.
    const row = await fetchExportRequestById(res.id);
    if (row) setActiveRequest(row);

    if (res.invoked) {
      setResultMessage(t('export.processing'));
      poll(res.id, 0);
    } else {
      // Row persisted but assembler did not complete inline — honest pending.
      setResultMessage(
        res.error ? t('export.pendingService') : t('export.processing'),
      );
      // Still poll: an operator/cron may flip the row to ready.
      poll(res.id, 0);
    }
  };

  const handleDownload = async (row: ExportRequestRow) => {
    if (!row.file_url) {
      toast.error(t('export.downloadError'));
      return;
    }
    const res = await getExportSignedUrl(row.file_url);
    if (!res.url) {
      toast.error(t('export.downloadError'));
      return;
    }
    window.open(res.url, '_blank', 'noopener,noreferrer');
  };

  const resetWizard = () => {
    if (pollRef.current) window.clearTimeout(pollRef.current);
    setActiveRequest(null);
    setResultMessage('');
    setScope(['all']);
    setFormat('json');
    setStep(1);
  };

  const fmtDate = (iso: string | null): string =>
    iso ? new Date(iso).toLocaleDateString(i18n.language) : '';

  return (
    <>
      <Card as="article">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-50">
              <Download className="h-5 w-5 text-green-600" aria-hidden="true" />
            </div>
            <div>
              <h2 id={exportHeadingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('export.title')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('export.subtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Step indicator with accessible labels */}
          <ol className="flex items-center gap-2 mb-6 list-none m-0 p-0" aria-label={t('export.step', { current: step, total: 3 })}>
            {[1, 2, 3].map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span
                  aria-current={s === step ? 'step' : undefined}
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                    s <= step ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500',
                  )}
                >
                  {s}
                  <span className="sr-only">
                    {s === 1 ? t('export.steps.scope') : s === 2 ? t('export.steps.format') : t('export.steps.result')}
                  </span>
                </span>
                {s < 3 && <span aria-hidden="true" className={cn('w-8 h-0.5', s < step ? 'bg-blue-600' : 'bg-gray-300')} />}
              </li>
            ))}
          </ol>

          {step === 1 && (
            <div className="space-y-3">
              <h3 className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('export.chooseScope')}</h3>
              <button
                type="button"
                onClick={() => setScope(['all'])}
                aria-pressed={scope.includes('all')}
                className={cn('w-full p-3 rounded-xl border text-left min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]', scope.includes('all') && 'ring-2 ring-blue-500')}
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t('export.all')}</span>
                <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('export.allDesc')}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                {DATA_CATEGORY_KEYS.map((key) => {
                  const Icon = CATEGORY_ICONS[key];
                  const selected = scope.includes(key) && !scope.includes('all');
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleCategory(key)}
                      aria-pressed={selected}
                      className={cn('p-3 rounded-xl border text-left min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]', selected && 'ring-2 ring-blue-500')}
                      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                    >
                      <Icon className="h-5 w-5 text-blue-500" aria-hidden="true" />
                      <span className="block text-xs font-medium mt-1" style={{ color: 'var(--theme-text)' }}>
                        {t(`category.${key}.label`)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Button onClick={() => setStep(2)} className="w-full mt-3">
                {t('export.next')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('export.chooseFormat')}</h3>
              {EXPORT_FORMATS.map((f) => {
                const Icon = FORMAT_ICONS[f];
                const selected = format === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    aria-pressed={selected}
                    className={cn('w-full p-3 rounded-xl border text-left flex items-center gap-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]', selected && 'ring-2 ring-blue-500')}
                    style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                  >
                    <Icon className="h-5 w-5 text-blue-500 shrink-0" aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`export.format.${f}`)}</span>
                      <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`export.format.${f}Desc`)}</span>
                    </span>
                    {selected && <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
              {format === 'pdf' && (
                <p className="text-xs p-2 rounded-lg bg-amber-50 text-amber-800" role="note">{t('export.pdfNote')}</p>
              )}
              <div className="flex gap-2 mt-3">
                <Button variant="outline" onClick={() => setStep(1)}>{t('export.back')}</Button>
                <Button onClick={handleSubmit} isLoading={submitting} className="flex-1">
                  {submitting ? t('export.submitting') : t('export.submit')}
                  {!submitting && <Download className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8" aria-live="polite">
              {activeRequest?.status === 'ready' ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--theme-text)' }}>{t('export.requested')}</h3>
                  <p className="text-sm mb-2" style={{ color: 'var(--theme-text-secondary)' }}>{t('export.ready')}</p>
                  {activeRequest.expires_at && (
                    <p className="text-xs mb-4" style={{ color: 'var(--theme-text-muted)' }}>
                      {t('export.readyHint', { date: fmtDate(activeRequest.expires_at) })}
                    </p>
                  )}
                  <div className="flex gap-2 justify-center">
                    <Button onClick={() => void handleDownload(activeRequest)}>
                      <Download className="h-4 w-4" aria-hidden="true" /> {t('export.download')}
                    </Button>
                    <Button variant="outline" onClick={resetWizard}>{t('export.newExport')}</Button>
                  </div>
                </>
              ) : activeRequest?.status === 'failed' ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="h-8 w-8 text-amber-600" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--theme-text)' }}>{t('export.requested')}</h3>
                  <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>
                    {activeRequest.error_detail === 'export_service_unconfigured'
                      ? t('export.failedServiceUnconfigured')
                      : t('export.failed')}
                  </p>
                  <Button variant="outline" onClick={resetWizard}>{t('export.newExport')}</Button>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <Loader2 className="h-8 w-8 text-blue-600 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--theme-text)' }}>{t('export.requested')}</h3>
                  <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>{resultMessage || t('export.processing')}</p>
                  <Button variant="outline" onClick={resetWizard}>{t('export.newExport')}</Button>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prior exports — real history */}
      <Card as="article">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <Clock className="h-5 w-5 text-gray-600" aria-hidden="true" />
            </div>
            <div>
              <h2 id={historyHeadingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('history.title')}</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('history.subtitle')}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading && (
            <div className="space-y-2" aria-busy="true">
              {[0, 1].map((i) => <Skeleton key={i} className="h-14" label={t('common.loading')} />)}
            </div>
          )}
          {!historyLoading && historyError && (
            <div role="alert" className="text-center py-6">
              <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('history.loadError')}</p>
              <Button variant="outline" onClick={() => void loadHistory()}>{t('common.retry')}</Button>
            </div>
          )}
          {!historyLoading && !historyError && history.length === 0 && (
            <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('history.empty')}</p>
          )}
          {!historyLoading && !historyError && history.length > 0 && (
            <ul className="space-y-2 list-none m-0 p-0">
              {history.map((exp) => (
                <li key={exp.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                  <Archive className="h-5 w-5 text-blue-500 shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {exp.format.toUpperCase()}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      {fmtDate(exp.requested_at)}
                    </div>
                  </div>
                  <Badge
                    variant={
                      exp.status === 'ready' ? 'success'
                        : exp.status === 'processing' || exp.status === 'pending' ? 'warning'
                          : exp.status === 'failed' ? 'error' : 'default'
                    }
                    size="sm"
                  >
                    {t(`history.status.${exp.status}`)}
                  </Badge>
                  {exp.status === 'ready' && exp.file_url && (
                    <Button variant="outline" size="icon" onClick={() => void handleDownload(exp)} aria-label={t('export.download')}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
