import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Fingerprint, Scale } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { CertificateManagement } from './CertificateManagement';
import { SigningFlow } from './SigningFlow';
import { DocumentVault } from './DocumentVault';
import { PublicVerification } from './PublicVerification';
import type { EimzoCertificate } from './eimzoApi';

const USE_CASE_KEYS = ['gov', 'contracts', 'medical', 'education', 'business', 'personal'] as const;
const USE_CASE_ICONS: Record<(typeof USE_CASE_KEYS)[number], string> = {
  gov: '🏛️',
  contracts: '📄',
  medical: '🏥',
  education: '🎓',
  business: '💼',
  personal: '📋',
};

/**
 * E-Imzo digital-signature surface (route /dashboard/e-imzo).
 *
 * Trust-critical: this page makes NO fabricated claims. Certificates and signed
 * documents are read per-user from the database; signing computes a REAL SHA-256
 * and surfaces an honest "pending government accreditation" state when the
 * E-IMZO service is not connected. Fully localized (e-imzo namespace, 4 locales).
 */
export function EImzoPage() {
  const { t } = useTranslation('e-imzo');
  const [certificates, setCertificates] = useState<EimzoCertificate[]>([]);
  const [vaultRefresh, setVaultRefresh] = useState(0);

  const handleCertsLoaded = useCallback((certs: EimzoCertificate[]) => {
    setCertificates(certs);
  }, []);

  const handleSigned = useCallback(() => {
    setVaultRefresh((n) => n + 1);
  }, []);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <header>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Fingerprint className="h-7 w-7 text-indigo-600" aria-hidden="true" />
          {t('page.title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('page.subtitle')}
        </p>
      </header>

      {/* Use cases */}
      <section aria-label={t('useCases.title')}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {USE_CASE_KEYS.map((key) => (
            <div
              key={key}
              className="p-4 rounded-xl border"
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg" aria-hidden="true">{USE_CASE_ICONS[key]}</span>
                <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                  {t(`useCases.${key}.label`)}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {t(`useCases.${key}.desc`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <CertificateManagement onCertsLoaded={handleCertsLoaded} />

      <SigningFlow certificates={certificates} onSigned={handleSigned} />

      <DocumentVault refreshKey={vaultRefresh} />

      <PublicVerification />

      {/* Legal notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Scale className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('legal.title')}</p>
              <p>{t('legal.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
