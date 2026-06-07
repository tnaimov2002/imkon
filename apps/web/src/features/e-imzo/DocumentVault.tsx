import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Lock, CheckCircle2, Clock, Download, Users, AlertTriangle, RotateCw, Hash,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  getSignedDocuments,
  getSignedDocumentUrl,
  type SignedDocument,
} from './eimzoApi';

interface Props {
  /** Bump to force a refetch after a new signature is recorded. */
  refreshKey?: number;
}

function statusBadgeVariant(status: string): 'success' | 'warning' | 'error' | 'info' {
  if (status === 'signed' || status === 'fully_signed' || status === 'completed') return 'success';
  if (status === 'failed') return 'error';
  return 'warning';
}

function statusKey(status: string): string {
  if (status === 'completed') return 'signed';
  return status;
}

/**
 * Signed-document vault — REAL per-user reads from doc_user_forms (eimzo). Honest
 * loading / error+retry / empty states. Download via short-lived signed URL.
 */
export function DocumentVault({ refreshKey = 0 }: Props) {
  const { t } = useTranslation('e-imzo');
  const { user } = useAuth();
  const [docs, setDocs] = useState<SignedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'signed' | 'pending_accreditation'>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [revealedHashId, setRevealedHashId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await getSignedDocuments(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setDocs(res.items);
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const filtered = useMemo(() => {
    if (filter === 'all') return docs;
    if (filter === 'signed') {
      return docs.filter((d) => ['signed', 'fully_signed', 'completed'].includes(d.status));
    }
    return docs.filter((d) => !['signed', 'fully_signed', 'completed'].includes(d.status));
  }, [docs, filter]);

  const handleDownload = async (docu: SignedDocument) => {
    if (!docu.filePath) {
      toast.error(t('signing.downloadError'));
      return;
    }
    setDownloadingId(docu.id);
    const { url, error: dlErr } = await getSignedDocumentUrl(docu.filePath);
    setDownloadingId(null);
    if (!url) {
      toast.error(dlErr || t('signing.downloadError'));
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filters: Array<{ key: typeof filter; label: string }> = [
    { key: 'all', label: t('vault.filterAll') },
    { key: 'signed', label: t('vault.status.signed') },
    { key: 'pending_accreditation', label: t('vault.status.pending_accreditation') },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50">
            <Lock className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('vault.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('vault.subtitle')}
            </p>
          </div>
          {!loading && !error && (
            <Badge variant="info" size="sm" className="ml-auto">{t('vault.count', { count: docs.length })}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div aria-live="polite" className="sr-only">{loading ? t('vault.loading') : ''}</div>

        {/* Filters */}
        {!loading && !error && docs.length > 0 && (
          <div className="flex gap-1 mb-4 overflow-x-auto pb-1" role="group" aria-label={t('vault.title')}>
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  aria-pressed={active}
                  className={
                    'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] ' +
                    (active ? 'bg-blue-600 text-white' : 'hover:bg-gray-100')
                  }
                  style={!active ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="space-y-2" role="status" aria-label={t('vault.loading')}>
            <Skeleton className="h-16 w-full" label={t('vault.loading')} />
            <Skeleton className="h-16 w-full" label={t('vault.loading')} />
            <Skeleton className="h-16 w-full" label={t('vault.loading')} />
          </div>
        ) : error ? (
          <div className="text-center py-8" role="alert">
            <AlertTriangle className="h-10 w-10 mx-auto mb-2 text-amber-500" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('vault.errorTitle')}</p>
            <Button variant="outline" size="sm" onClick={load}>
              <RotateCw className="h-4 w-4" aria-hidden="true" /> {t('certificates.retry')}
            </Button>
          </div>
        ) : docs.length === 0 ? (
          <div className="text-center py-8">
            <Lock className="h-10 w-10 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{t('vault.empty')}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('vault.emptyHint')}</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.map((docu) => {
              const sKey = statusKey(docu.status);
              const isSigned = ['signed', 'fully_signed', 'completed'].includes(docu.status);
              return (
                <li
                  key={docu.id}
                  className="flex items-center gap-3 p-3 rounded-xl border transition-colors hover:shadow-sm"
                  style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                >
                  <div className={'w-10 h-10 rounded-lg flex items-center justify-center ' + (isSigned ? 'bg-emerald-100' : 'bg-amber-100')}>
                    {isSigned
                      ? <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                      : <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{docu.title}</div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                      <Badge variant={statusBadgeVariant(docu.status)} size="sm">
                        {t(`vault.status.${sKey}`, { defaultValue: docu.status })}
                      </Badge>
                      {docu.signatories.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3 w-3" aria-hidden="true" /> {docu.signatories.join(', ')}
                        </span>
                      )}
                      {docu.signedAt && <span>{new Date(docu.signedAt).toLocaleDateString()}</span>}
                    </div>
                    {revealedHashId === docu.id && docu.documentHash && (
                      <div className="mt-1 font-mono text-[11px] break-all" style={{ color: 'var(--theme-text-secondary)' }}>
                        SHA-256: {docu.documentHash}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {docu.documentHash && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('vault.viewHash')}
                        aria-pressed={revealedHashId === docu.id}
                        onClick={() => setRevealedHashId(revealedHashId === docu.id ? null : docu.id)}
                      >
                        <Hash className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    )}
                    {docu.filePath && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('vault.download')}
                        isLoading={downloadingId === docu.id}
                        onClick={() => handleDownload(docu)}
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
