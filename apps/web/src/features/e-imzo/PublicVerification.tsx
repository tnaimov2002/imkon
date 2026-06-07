import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck, QrCode, Search, CheckCircle2, XCircle, AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { verifyByHash, type VerifyResult } from './eimzoApi';

/**
 * Public verification — REAL hash lookup against persisted signature records.
 * Properly labeled SHA-256 input; honest found / not-found / error states with
 * aria-live announcements. No fabricated "verified" result.
 */
export function PublicVerification() {
  const { t } = useTranslation('e-imzo');
  const [hash, setHash] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);

  const onVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!hash.trim()) {
      setResult({ state: 'error', error: 'empty' });
      return;
    }
    setChecking(true);
    setResult(null);
    const res = await verifyByHash(hash);
    setResult(res);
    setChecking(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-50">
            <ShieldCheck className="h-5 w-5 text-teal-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('verify.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('verify.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-4">
          {/* QR — honestly labeled as coming soon, not a fake "demo verify" */}
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <QrCode className="h-8 w-8 text-blue-500 mb-2" aria-hidden="true" />
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>{t('verify.qrTitle')}</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{t('verify.qrDesc')}</p>
            <Button variant="outline" size="sm" disabled aria-disabled="true">
              <QrCode className="h-4 w-4" aria-hidden="true" /> {t('verify.qrComing')}
            </Button>
          </div>

          {/* Hash verification — REAL */}
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <Search className="h-8 w-8 text-emerald-500 mb-2" aria-hidden="true" />
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>{t('verify.hashTitle')}</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{t('verify.hashDesc')}</p>
            <form onSubmit={onVerify} className="space-y-2" noValidate>
              <Input
                label={t('verify.hashInputLabel')}
                hideLabel
                placeholder={t('verify.hashInputPlaceholder')}
                value={hash}
                onChange={(e) => setHash(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                error={result?.state === 'error' && result.error === 'empty' ? t('verify.inputRequired') : undefined}
              />
              <Button type="submit" variant="outline" size="sm" isLoading={checking} className="w-full">
                <Search className="h-4 w-4" aria-hidden="true" />
                {checking ? t('verify.checking') : t('verify.check')}
              </Button>
            </form>
          </div>
        </div>

        {/* Result */}
        <div aria-live="polite" className="mt-4">
          {checking && <p className="sr-only">{t('verify.checking')}</p>}

          {result && result.state === 'found' && (
            <div className="rounded-xl border p-4" style={{ borderColor: '#10b981', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                <span className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{t('verify.resultFoundTitle')}</span>
              </div>
              <dl className="grid sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <dt style={{ color: 'var(--theme-text-muted)' }}>{t('verify.statusLabel')}</dt>
                  <dd>
                    <Badge variant="success" size="sm">
                      {t(`vault.status.${result.status === 'completed' ? 'signed' : result.status}`, { defaultValue: result.status ?? '' })}
                    </Badge>
                  </dd>
                </div>
                {result.signedAt && (
                  <div>
                    <dt style={{ color: 'var(--theme-text-muted)' }}>{t('verify.signedAtLabel')}</dt>
                    <dd style={{ color: 'var(--theme-text)' }}>{new Date(result.signedAt).toLocaleString()}</dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt style={{ color: 'var(--theme-text-muted)' }}>{t('verify.hashInputLabel')}</dt>
                  <dd className="font-mono break-all" style={{ color: 'var(--theme-text)' }}>{result.documentHash}</dd>
                </div>
              </dl>
            </div>
          )}

          {result && result.state === 'not_found' && (
            <div className="rounded-xl border p-4" role="status" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-1">
                <XCircle className="h-5 w-5 text-gray-400" aria-hidden="true" />
                <span className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{t('verify.resultNotFoundTitle')}</span>
              </div>
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('verify.resultNotFound')}</p>
            </div>
          )}

          {result && result.state === 'error' && result.error !== 'empty' && (
            <div className="rounded-xl border p-4" role="alert" style={{ borderColor: '#b00020', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#b00020]" aria-hidden="true" />
                <span className="text-sm" style={{ color: 'var(--theme-text)' }}>{t('verify.resultError')}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
