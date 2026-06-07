import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Key, HardDrive, Plus, AlertTriangle, RotateCw, Trash2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthProvider';
import { AddCertificateDialog } from './AddCertificateDialog';
import {
  getCertificates,
  removeCertificate,
  type EimzoCertificate,
} from './eimzoApi';

function certKind(cert: EimzoCertificate): string {
  const k = (cert.metadata?.kind as string) || cert.cert_type || 'cloud';
  return k;
}

function fingerprintOf(cert: EimzoCertificate): string | null {
  const fp = cert.metadata?.fingerprint;
  return typeof fp === 'string' && fp ? fp : null;
}

interface RemoveState {
  cert: EimzoCertificate;
  confirmText: string;
  busy: boolean;
}

interface Props {
  /** Bubble certificate list up so the signing flow can use it. */
  onCertsLoaded?: (certs: EimzoCertificate[]) => void;
}

/**
 * Certificate management — REAL per-user doc_certificates reads with loading,
 * error+retry, and honest empty states. Add via dialog; remove via typed
 * confirmation. Certificates show an honest verified/unverified badge.
 */
export function CertificateManagement({ onCertsLoaded }: Props) {
  const { t } = useTranslation('e-imzo');
  const { user } = useAuth();
  const [certs, setCerts] = useState<EimzoCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [removeState, setRemoveState] = useState<RemoveState | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await getCertificates(user.id);
    if (res.error) {
      setError(res.error);
    } else {
      setCerts(res.items);
      onCertsLoaded?.(res.items);
    }
    setLoading(false);
  }, [user?.id, onCertsLoaded]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdded = (cert: EimzoCertificate) => {
    const next = [cert, ...certs];
    setCerts(next);
    onCertsLoaded?.(next);
    setAddOpen(false);
  };

  const confirmWord = t('certificates.removeConfirmWord');

  const doRemove = async () => {
    if (!removeState || !user?.id) return;
    setRemoveState({ ...removeState, busy: true });
    const { ok, error: rmErr } = await removeCertificate(user.id, removeState.cert.id);
    if (!ok) {
      toast.error(rmErr || t('certificates.removeError'));
      setRemoveState({ ...removeState, busy: false });
      return;
    }
    toast.success(t('certificates.removed'));
    const next = certs.filter((c) => c.id !== removeState.cert.id);
    setCerts(next);
    onCertsLoaded?.(next);
    setRemoveState(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
            <Key className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('certificates.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('certificates.subtitle')}
            </p>
          </div>
          <Button variant="outline" size="sm" className="ml-auto" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('certificates.add')}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Live region for async status */}
        <div aria-live="polite" className="sr-only">
          {loading ? t('certificates.loading') : ''}
        </div>

        {loading ? (
          <div className="space-y-3" role="status" aria-label={t('certificates.loading')}>
            <Skeleton className="h-24 w-full" label={t('certificates.loading')} />
            <Skeleton className="h-24 w-full" label={t('certificates.loading')} />
          </div>
        ) : error ? (
          <div className="text-center py-8" role="alert">
            <AlertTriangle className="h-10 w-10 mx-auto mb-2 text-amber-500" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('certificates.errorTitle')}
            </p>
            <Button variant="outline" size="sm" onClick={load}>
              <RotateCw className="h-4 w-4" aria-hidden="true" /> {t('certificates.retry')}
            </Button>
          </div>
        ) : certs.length === 0 ? (
          <div className="text-center py-8">
            <Key className="h-10 w-10 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
              {t('certificates.empty')}
            </p>
            <p className="text-xs mt-1 mb-3" style={{ color: 'var(--theme-text-muted)' }}>
              {t('certificates.emptyHint')}
            </p>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> {t('certificates.addLong')}
            </Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {certs.map((cert) => {
              const kind = certKind(cert);
              const fp = fingerprintOf(cert);
              return (
                <li
                  key={cert.id}
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor: cert.verified ? '#10b981' : 'var(--theme-border)',
                    background: 'var(--theme-surface)',
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-100">
                      <HardDrive className="h-5 w-5 text-blue-600" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>
                        {cert.name}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                        {cert.issuer || t(`certificates.type.${kind}`)}
                      </div>
                    </div>
                    <Badge variant={cert.verified ? 'success' : 'warning'} size="sm">
                      {cert.verified ? (
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          {t('certificates.status.verified')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          {t('certificates.status.unverified')}
                        </span>
                      )}
                    </Badge>
                  </div>

                  {!cert.verified && (
                    <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>
                      {t('certificates.unverifiedNote')}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                      <div style={{ color: 'var(--theme-text-muted)' }}>{t('certificates.validityLabel')}</div>
                      <div style={{ color: 'var(--theme-text)' }}>{cert.issued_at || '—'}</div>
                    </div>
                    <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                      <div style={{ color: 'var(--theme-text-muted)' }}>{t('certificates.fingerprintLabel')}</div>
                      <div className="font-mono break-all" style={{ color: 'var(--theme-text)' }}>{fp || '—'}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRemoveState({ cert, confirmText: '', busy: false })}
                    >
                      <Trash2 className="h-4 w-4 text-[#b00020]" aria-hidden="true" />
                      <span className="text-[#b00020]">{t('certificates.remove')}</span>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <AddCertificateDialog isOpen={addOpen} onClose={() => setAddOpen(false)} onAdded={handleAdded} />

      {removeState && (
        <Dialog
          isOpen={!!removeState}
          onClose={() => !removeState.busy && setRemoveState(null)}
          title={t('certificates.removeConfirmTitle')}
          size="md"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              {t('certificates.removeConfirmBody', { name: removeState.cert.name })}
            </p>
            <Input
              label={t('certificates.removeConfirmInput')}
              placeholder={confirmWord}
              autoComplete="off"
              value={removeState.confirmText}
              onChange={(e) => setRemoveState({ ...removeState, confirmText: e.target.value })}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setRemoveState(null)} disabled={removeState.busy}>
                {t('addCert.cancel')}
              </Button>
              <Button
                variant="destructive"
                isLoading={removeState.busy}
                disabled={removeState.confirmText.trim() !== confirmWord}
                onClick={doRemove}
              >
                {t('certificates.remove')}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </Card>
  );
}
