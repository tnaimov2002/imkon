/**
 * DataPortabilityPage — GDPR / Uzbek-data-law "Data Rights" surface
 * (route /dashboard/data-portability). Every control is wired to a REAL backend:
 *   - Inventory: live per-category counts
 *   - Export: real export_requests row + data-export edge function + signed-URL download
 *   - Restrictions: persisted via accessibility-prefs RPC
 *   - Deletion: real deletion_requests row with typed confirmation + cancel
 *   - Import: real file read/validate + user_profiles upsert
 *   - Rectification: in-app link to /dashboard/profile (real path, not a dead claim)
 *
 * Accessibility: semantic <main>/<section> landmarks tied to headings via
 * aria-labelledby; decorative icons aria-hidden; the rights cards anchor-scroll
 * to their functional sections.
 */
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Database, Shield, Eye, Download, Pencil, Trash2, ArrowRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthProvider';
import { InventorySection } from './components/InventorySection';
import { ExportSection } from './components/ExportSection';
import { RestrictionsSection } from './components/RestrictionsSection';
import { DeletionSection } from './components/DeletionSection';
import { ImportSection } from './components/ImportSection';

export function DataPortabilityPage() {
  const { t } = useTranslation('data-portability');
  const { user } = useAuth();

  // Stable ids tie each <section> to its heading via aria-labelledby.
  const inventoryHeadingId = useId();
  const exportHeadingId = useId();
  const historyHeadingId = useId();
  const restrictionsHeadingId = useId();
  const deletionHeadingId = useId();
  const importHeadingId = useId();
  const rightsHeadingId = useId();

  // Anchor targets for the rights cards.
  const exportSectionId = 'dp-export';
  const deletionSectionId = 'dp-deletion';
  const inventorySectionId = 'dp-inventory';

  return (
    <main className="space-y-6 max-w-5xl" aria-labelledby="dp-page-title">
      <div>
        <h1 id="dp-page-title" className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Database className="h-7 w-7 text-emerald-500" aria-hidden="true" />
          {t('page.title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{t('page.subtitle')}</p>
      </div>

      {/* User rights — actionable navigation, not dead decoration */}
      <section aria-labelledby={rightsHeadingId}>
        <h2 id={rightsHeadingId} className="sr-only">{t('page.title')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <RightCard icon={Eye} label={t('rights.view.label')} desc={t('rights.view.desc')} href={`#${inventorySectionId}`} />
          <RightCard icon={Download} label={t('rights.export.label')} desc={t('rights.export.desc')} href={`#${exportSectionId}`} />
          <RightCard icon={Pencil} label={t('rights.rectify.label')} desc={t('rights.rectify.desc')} to="/dashboard/profile" external />
          <RightCard icon={Trash2} label={t('rights.delete.label')} desc={t('rights.delete.desc')} href={`#${deletionSectionId}`} />
        </div>
      </section>

      {!user?.id ? (
        <Card>
          <CardContent className="py-6">
            <p className="text-sm text-center" style={{ color: 'var(--theme-text-secondary)' }}>{t('common.loading')}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <section id={inventorySectionId} aria-labelledby={inventoryHeadingId} className="scroll-mt-20">
            <InventorySection userId={user.id} headingId={inventoryHeadingId} />
          </section>

          <section id={exportSectionId} aria-labelledby={exportHeadingId} className="scroll-mt-20 space-y-6">
            <ExportSection
              userId={user.id}
              exportHeadingId={exportHeadingId}
              historyHeadingId={historyHeadingId}
            />
          </section>

          {/* Rectification path — real in-app navigation */}
          <section aria-label={t('rights.rectify.label')}>
            <Card>
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <Pencil className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>{t('rights.rectify.label')}</p>
                    <p className="text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('rights.rectifyExplain')}</p>
                    <Link
                      to="/dashboard/profile"
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#0050b3] underline-offset-4 hover:underline min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
                    >
                      {t('rights.openProfile')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby={restrictionsHeadingId}>
            <RestrictionsSection headingId={restrictionsHeadingId} />
          </section>

          <section id={deletionSectionId} aria-labelledby={deletionHeadingId} className="scroll-mt-20">
            <DeletionSection userId={user.id} headingId={deletionHeadingId} />
          </section>

          <section aria-labelledby={importHeadingId}>
            <ImportSection userId={user.id} headingId={importHeadingId} />
          </section>
        </>
      )}

      {/* Legal notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('page.legalTitle')}</p>
              <p>{t('page.legalBody')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

interface RightCardProps {
  icon: typeof Eye;
  label: string;
  desc: string;
  /** In-page anchor (#id) */
  href?: string;
  /** Router path */
  to?: string;
  external?: boolean;
}

function RightCard({ icon: Icon, label, desc, href, to }: RightCardProps) {
  const content = (
    <>
      <Icon className="h-6 w-6 mx-auto text-blue-500" aria-hidden="true" />
      <span className="block font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{label}</span>
      <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>{desc}</span>
    </>
  );

  const className =
    'p-4 rounded-xl border text-center block transition-all hover:shadow-md hover:border-[#0050b3]/40 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]';

  if (to) {
    return (
      <Link to={to} className={className} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={className} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      {content}
    </a>
  );
}
