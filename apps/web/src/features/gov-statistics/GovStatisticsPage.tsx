/**
 * Government Statistics — real, public-readable aggregate data.
 *
 * Every figure is read from `public.platform_statistics` (RLS: public read).
 * Series that do not yet exist in the live data — disability-type breakdown,
 * per-region employment/education/health, periodic reports, policy-impact
 * tracking — render honest "official statistics integration pending" panels
 * instead of fabricated numbers. The CSV download is a genuine client-side
 * Blob built from the same query that feeds the page. The participation-consent
 * selector is a device-local preference (no consent column exists yet) and says
 * so explicitly.
 */

import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  MapPin,
  Shield,
  FileText,
  Eye,
  Download,
  CheckCircle2,
  CalendarDays,
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge } from '@/components/ui';
import { useStatsData, useStatsConsent } from './useStatsData';
import {
  getOverallMetric,
  groupByRegion,
  sumRegional,
  listPeriods,
  buildCsv,
  downloadCsv,
  type StatRow,
} from './statsApi';
import {
  OVERVIEW_METRIC_NAMES,
  metricLabelKey,
  metricIcon,
  regionLabelKey,
  formatCount,
  formatMetricValue,
} from './statsLabels';
import { CONSENT_LEVELS, type ConsentLevel } from './consent';
import {
  StatsRowSkeleton,
  StatsErrorState,
  StatsEmptyState,
  StatsPendingState,
} from './StatsStates';
import './gov-statistics.css';

/* ── Section header ── */
function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon: typeof BarChart3;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="gs-chip">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
          {title}
        </h2>
        <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
          {subtitle}
        </p>
      </div>
      {action ? <div className="ml-auto">{action}</div> : null}
    </div>
  );
}

/* ── Overview metric cards (overall, region=null) ── */
function OverviewDashboard({ rows, lang }: { rows: StatRow[]; lang: string }) {
  const { t } = useTranslation('gov-statistics');

  const present = useMemo(
    () =>
      OVERVIEW_METRIC_NAMES.map((name) => ({
        name: name as string,
        value: getOverallMetric(rows, name),
      })).filter((m): m is { name: string; value: number } => m.value !== null),
    [rows],
  );

  if (present.length === 0) {
    return (
      <StatsEmptyState
        title={t('states.emptyTitle')}
        message={t('states.emptyOverview')}
      />
    );
  }

  return (
    <div className="gs-metric-grid">
      {present.map((m) => {
        const Icon = metricIcon(m.name);
        return (
          <div key={m.name} className="gs-metric">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="h-4 w-4" style={{ color: 'var(--gs-600)' }} aria-hidden="true" />
              <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {t(metricLabelKey(m.name))}
              </span>
            </div>
            <div className="font-bold text-xl" style={{ color: 'var(--theme-text)' }}>
              {formatMetricValue(m.name, m.value, lang)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Region-aware breakdown for total_users (table + bars) ── */
function RegionalBreakdown({ rows, lang }: { rows: StatRow[]; lang: string }) {
  const { t, i18n } = useTranslation('gov-statistics');

  const data = useMemo(() => groupByRegion(rows, 'total_users'), [rows]);
  const total = useMemo(() => sumRegional(data), [data]);
  const max = useMemo(() => (data.length ? Math.max(...data.map((d) => d.value)) : 0), [data]);

  const regionName = (region: string): string => {
    const key = regionLabelKey(region);
    return key ? t(key) : region;
  };

  if (data.length === 0) {
    return (
      <StatsPendingState
        title={t('regional.title')}
        message={t('regional.pending')}
        badge={t('states.pendingBadge')}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="gs-table">
        <caption>{t('regional.caption')}</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left">
              {t('regional.colRegion')}
            </th>
            <th scope="col" className="text-right">
              {t('regional.colUsers')}
            </th>
            <th scope="col" className="text-left">
              {t('regional.colShare')}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => {
            const name = regionName(d.region);
            const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
            const barPct = max > 0 ? Math.round((d.value / max) * 100) : 0;
            const valueText = formatCount(d.value, lang);
            return (
              <tr key={d.region}>
                <th scope="row" className="text-left font-medium" style={{ color: 'var(--theme-text)' }}>
                  {name}
                </th>
                <td className="text-right" style={{ color: 'var(--theme-text-secondary)' }}>
                  {valueText}
                </td>
                <td>
                  <div className="gs-bar-row">
                    <div
                      className="gs-bar-track"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={t('regional.barLabel', {
                        region: name,
                        value: valueText,
                        percent: pct,
                      })}
                    >
                      <div className="gs-bar-fill" style={{ width: `${barPct}%` }} />
                    </div>
                    <span
                      className="text-xs"
                      style={{ color: 'var(--theme-text-muted)', minWidth: '2.5rem', textAlign: 'right' }}
                    >
                      {new Intl.NumberFormat(i18n.language.startsWith('ru') ? 'ru-RU' : i18n.language.startsWith('en') ? 'en-US' : 'uz-UZ', { style: 'percent' }).format(pct / 100)}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="text-left" style={{ color: 'var(--theme-text)' }}>
              {t('regional.total')}
            </th>
            <td className="text-right" style={{ color: 'var(--theme-text)' }}>
              {formatCount(total, lang)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* ── Participation consent (device-local radiogroup) ── */
const CONSENT_BADGE: Record<ConsentLevel, string> = {
  none: 'minimal',
  basic_demographics: 'basic',
  full_anonymized: 'recommended',
  identified_research: 'special',
};

function ConsentSection() {
  const { t } = useTranslation('gov-statistics');
  const { level, setLevel, ready } = useStatsConsent(t('consent.savedLocal'));

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          icon={Shield}
          title={t('consent.title')}
          subtitle={t('consent.subtitle')}
        />
      </CardHeader>
      <CardContent>
        {/* Honest device-local scope note */}
        <div
          className="mb-3 rounded-lg p-3 text-xs"
          style={{ background: 'var(--gs-50)', color: 'var(--gs-800)', border: '1px solid var(--gs-200)' }}
          role="note"
        >
          {t('consent.scopeNote')}
        </div>

        <div
          role="radiogroup"
          aria-label={t('consent.groupLabel')}
          aria-busy={!ready || undefined}
          className="space-y-2"
        >
          {CONSENT_LEVELS.map((key) => {
            const checked = level === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setLevel(key)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const idx = CONSENT_LEVELS.indexOf(key);
                    setLevel(CONSENT_LEVELS[(idx + 1) % CONSENT_LEVELS.length]!);
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const idx = CONSENT_LEVELS.indexOf(key);
                    setLevel(CONSENT_LEVELS[(idx - 1 + CONSENT_LEVELS.length) % CONSENT_LEVELS.length]!);
                  }
                }}
                className="gs-consent-option"
              >
                <span className="flex items-center gap-3">
                  <span className="flex-1">
                    <span className="block font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {t(`consent.options.${key}.label`)}
                    </span>
                    <span className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      {t(`consent.options.${key}.desc`)}
                    </span>
                  </span>
                  <span className="gs-pending-badge">{t(`consent.badges.${CONSENT_BADGE[key]}`)}</span>
                  {checked ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--gs-600)' }} aria-hidden="true" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main page ── */
export function GovStatisticsPage() {
  const { t, i18n } = useTranslation('gov-statistics');
  const lang = i18n.language;
  const { rows, loading, error, refetch } = useStatsData();

  const periods = useMemo(() => listPeriods(rows), [rows]);
  const latestPeriod = periods[0] ?? null;

  // CSV is built from the real fetched rows (optionally the visible period).
  const handleDownload = () => {
    const exportRows = latestPeriod ? rows.filter((r) => r.period === latestPeriod) : rows;
    if (exportRows.length === 0) {
      toast.error(t('overview.downloadEmpty'));
      return;
    }
    const csv = buildCsv(exportRows);
    const stamp = latestPeriod ?? new Date().toISOString().slice(0, 10);
    const ok = downloadCsv(csv, `imkon-statistics-${stamp}.csv`);
    toast[ok ? 'success' : 'error'](
      ok ? t('overview.downloadDone', { count: exportRows.length }) : t('overview.downloadError'),
    );
  };

  const downloadDisabled = loading || !!error || rows.length === 0;

  return (
    <div className="gs-root space-y-6 max-w-5xl">
      {/* Header */}
      <header>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <BarChart3 className="h-7 w-7" style={{ color: 'var(--gs-600)' }} aria-hidden="true" />
          {t('page.title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('page.subtitle')}
        </p>
      </header>

      {/* Ethical framework */}
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 list-none p-0 m-0">
        {(['anonymous', 'consent', 'transparent', 'minGroup'] as const).map((key) => (
          <li
            key={key}
            className="p-3 rounded-xl border text-center"
            style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
          >
            <div className="font-medium text-xs" style={{ color: 'var(--theme-text)' }}>
              {t(`ethics.${key}.label`)}
            </div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              {t(`ethics.${key}.desc`)}
            </div>
          </li>
        ))}
      </ul>

      {/* Consent */}
      <ConsentSection />

      {/* Overview */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={BarChart3}
            title={t('overview.title')}
            subtitle={t('overview.subtitle')}
            action={
              <div className="flex items-center gap-2">
                {latestPeriod ? (
                  <Badge variant="info" size="sm" className="gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">{t('overview.periodLabel')}: </span>
                    {latestPeriod}
                  </Badge>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  disabled={downloadDisabled}
                  aria-label={t('overview.downloadLabel')}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {t('overview.download')}
                </Button>
              </div>
            }
          />
        </CardHeader>
        <CardContent>
          {loading ? (
            <StatsRowSkeleton label={t('states.loading')} rows={6} />
          ) : error ? (
            <StatsErrorState
              title={t('states.errorTitle')}
              message={error}
              retryLabel={t('states.retry')}
              onRetry={refetch}
            />
          ) : (
            <OverviewDashboard rows={rows} lang={lang} />
          )}
        </CardContent>
      </Card>

      {/* Regional breakdown */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={MapPin}
            title={t('regional.title')}
            subtitle={t('regional.subtitle')}
          />
        </CardHeader>
        <CardContent>
          {loading ? (
            <StatsRowSkeleton label={t('states.loading')} rows={6} />
          ) : error ? (
            <StatsErrorState
              title={t('states.errorTitle')}
              message={error}
              retryLabel={t('states.retry')}
              onRetry={refetch}
            />
          ) : (
            <RegionalBreakdown rows={rows} lang={lang} />
          )}
        </CardContent>
      </Card>

      {/* Honest "integration pending" panels for series not in the live data */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <SectionHeader
              icon={PieChart}
              title={t('disability.title')}
              subtitle={t('disability.subtitle')}
            />
          </CardHeader>
          <CardContent>
            <StatsPendingState
              title={t('disability.pendingTitle')}
              message={t('disability.pending')}
              badge={t('states.pendingBadge')}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader
              icon={TrendingUp}
              title={t('policy.title')}
              subtitle={t('policy.subtitle')}
            />
          </CardHeader>
          <CardContent>
            <StatsPendingState
              title={t('policy.pendingTitle')}
              message={t('policy.pending')}
              badge={t('states.pendingBadge')}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <SectionHeader
            icon={FileText}
            title={t('reports.title')}
            subtitle={t('reports.subtitle')}
          />
        </CardHeader>
        <CardContent>
          <StatsPendingState
            title={t('reports.pendingTitle')}
            message={t('reports.pending')}
            badge={t('states.pendingBadge')}
          />
        </CardContent>
      </Card>

      {/* Transparency note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Eye className="h-5 w-5 shrink-0 mt-0.5" style={{ color: 'var(--gs-600)' }} aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('transparency.title')}
              </p>
              <p>{t('transparency.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
