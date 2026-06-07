import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Download } from 'lucide-react';
import {
  loadLatestComplianceReport,
  type ComplianceReport,
  type ComplianceCategory,
} from './enterpriseApi';
import {
  useTenants,
  BackButton,
  ScreenHeading,
  LoadingBlock,
  ErrorBlock,
  EmptyTenants,
  TenantPicker,
} from './enterpriseShared';

const NS = 'enterprise';

interface Props {
  headingRef?: RefObject<HTMLHeadingElement>;
  onBack: () => void;
}

function ratingKey(score: number): 'excellent' | 'good' | 'fair' | 'poor' {
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'good';
  if (score >= 60) return 'fair';
  return 'poor';
}

export function ComplianceReporting({ headingRef, onBack }: Props) {
  const { t } = useTranslation(NS);
  const { tenants, loading, error, backendMissing, selectedId, setSelectedId, selected, reload } = useTenants();

  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportMissing, setReportMissing] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const loadReport = useCallback(async () => {
    if (!selected) return;
    setReportLoading(true);
    setReportError(null);
    const result = await loadLatestComplianceReport(selected.id);
    setReport(result.report);
    setReportMissing(result.backendMissing);
    setReportError(result.error);
    setReportLoading(false);
  }, [selected]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  // Client-side "Download PDF": render a print-only view and invoke the browser
  // print dialog (user picks "Save as PDF"). Honest — built ONLY from real data.
  const handleDownload = useCallback(() => {
    if (!report) return;
    window.print();
    toast.success(t('compliance.downloadStarted'));
  }, [report, t]);

  const categories: ComplianceCategory[] = Array.isArray(report?.categories) ? report!.categories : [];
  const recommendations: string[] = Array.isArray(report?.recommendations) ? report!.recommendations : [];
  const score = report?.overall_score ?? 0;

  return (
    <div>
      <div className="ent-no-print">
        <BackButton onBack={onBack} />
        <ScreenHeading headingRef={headingRef} emoji="📋">
          {t('compliance.title')}
        </ScreenHeading>

        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={backendMissing ? t('common.backendMissing') : t('dashboard.loadError')} onRetry={() => void reload()} />
        ) : tenants.length === 0 ? (
          <EmptyTenants onCreate={onBack} />
        ) : selected ? (
          <>
            <TenantPicker tenants={tenants} selectedId={selectedId ?? ''} onChange={setSelectedId} />

            {reportLoading ? (
              <LoadingBlock />
            ) : reportError ? (
              <ErrorBlock message={reportMissing ? t('common.backendMissing') : t('compliance.loadError')} onRetry={() => void loadReport()} />
            ) : !report ? (
              <div className="ent-state ent-state-pending">
                <div className="ent-state-icon" aria-hidden="true">📋</div>
                <div className="ent-state-title">{t('compliance.noReportTitle')}</div>
                <div className="ent-state-desc">{t('compliance.noReportDesc')}</div>
                {/* Honest aria-disabled download: there is nothing real to export. */}
                <button
                  className="ent-btn ent-btn-outline"
                  type="button"
                  aria-disabled="true"
                  disabled
                  title={t('compliance.downloadDisabledReason')}
                >
                  <Download size={15} aria-hidden="true" /> {t('compliance.download')}
                </button>
                <p className="ent-help" style={{ marginTop: '0.5rem' }}>
                  {t('compliance.downloadDisabledReason')}
                </p>
              </div>
            ) : (
              <>
                <div
                  style={{ background: '#ecfdf5', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #a7f3d0', marginBottom: '1.5rem', textAlign: 'center' }}
                >
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#065f46' }}>
                    {score}
                    <span style={{ fontSize: '1rem' }}>/100</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>
                    {t('compliance.scoreLabel')} — {t(`compliance.rating.${ratingKey(score)}`)}
                  </div>
                  {report.report_date && (
                    <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.25rem' }}>
                      {t('compliance.reportDate')}: {new Date(report.report_date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {categories.length > 0 && (
                  <section aria-labelledby="ent-cat-heading">
                    <h2 id="ent-cat-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
                      {t('compliance.categoriesTitle')}
                    </h2>
                    {categories.map((c) => (
                      <div
                        key={c.key}
                        style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: `1.5px solid ${c.score >= 90 ? '#a7f3d0' : '#fde68a'}`, marginBottom: '0.5rem' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{c.key}</span>
                          <span style={{ fontWeight: 800, fontSize: '0.85rem', color: c.score >= 90 ? '#10b981' : '#f59e0b' }}>{c.score}%</span>
                        </div>
                        {c.detail && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.detail}</div>}
                      </div>
                    ))}
                  </section>
                )}

                {recommendations.length > 0 && (
                  <section aria-labelledby="ent-rec-heading" style={{ marginTop: '1rem' }}>
                    <h2 id="ent-rec-heading" className="ent-section-title" style={{ fontSize: '0.95rem' }}>
                      {t('compliance.recommendationsTitle')}
                    </h2>
                    <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                      {recommendations.map((r, i) => (
                        <li key={i} style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '0.3rem' }}>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <button
                  className="ent-btn ent-btn-outline"
                  type="button"
                  onClick={handleDownload}
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  <Download size={15} aria-hidden="true" /> {t('compliance.download')}
                </button>
              </>
            )}
          </>
        ) : null}
      </div>

      {/* Print-only view, built strictly from the real report. */}
      {report && (
        <div ref={printRef} className="ent-print" aria-hidden="true">
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{t('compliance.printTitle')}</h1>
          <p style={{ marginBottom: '0.25rem' }}>{selected?.name}</p>
          {report.report_date && (
            <p style={{ marginBottom: '1rem', color: '#555' }}>
              {t('compliance.reportDate')}: {new Date(report.report_date).toLocaleDateString()}
            </p>
          )}
          <p style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>
            {score}/100 — {t(`compliance.rating.${ratingKey(score)}`)}
          </p>
          {categories.length > 0 && (
            <>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{t('compliance.categoriesTitle')}</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.key} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '0.4rem 0' }}>{c.key}</td>
                      <td style={{ padding: '0.4rem 0', textAlign: 'right', fontWeight: 700 }}>{c.score}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {recommendations.length > 0 && (
            <>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{t('compliance.recommendationsTitle')}</h2>
              <ul style={{ paddingLeft: '1.2rem' }}>
                {recommendations.map((r, i) => (
                  <li key={i} style={{ marginBottom: '0.3rem' }}>
                    {r}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
