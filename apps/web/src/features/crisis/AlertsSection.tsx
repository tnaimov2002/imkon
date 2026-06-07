import { forwardRef, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchActiveAlerts, type EmergencyAlert } from './crisisApi';

type Severity = 'warning' | 'watch' | 'advisory';

function severityVariant(sev: string): 'error' | 'warning' | 'info' {
  if (sev === 'warning') return 'error';
  if (sev === 'watch') return 'warning';
  return 'info';
}

function severityKey(sev: string): Severity {
  if (sev === 'warning' || sev === 'watch') return sev;
  return 'advisory';
}

function formatDateTime(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale === 'uz-cyrl' ? 'uz' : locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const AlertsSection = forwardRef<HTMLElement>((_props, ref) => {
  const { t, i18n } = useTranslation('crisis');
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchActiveAlerts();
      setAlerts(rows);
      setFetchedAt(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card>
      <section ref={ref} aria-labelledby="crisis-alerts-heading" tabIndex={-1} className="focus-visible:outline-none">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50">
              <Bell className="h-5 w-5 text-amber-600" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 id="crisis-alerts-heading" className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('alerts.title')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('alerts.subtitle')}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={load} aria-label={t('common.retry')}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
              <p className="text-sm text-red-800">{t('alerts.loadError')}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={load}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-6" role="status">
              <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                {t('alerts.empty')}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                {t('alerts.emptyHint')}
              </p>
            </div>
          ) : (
            <ul className="space-y-3 list-none p-0">
              {alerts.map((a) => (
                <li
                  key={a.id}
                  className="p-4 rounded-xl border"
                  style={{
                    borderColor:
                      a.severity === 'warning' ? '#ef4444' : a.severity === 'watch' ? '#f59e0b' : 'var(--theme-border)',
                    background:
                      a.severity === 'warning' ? '#fef2f2' : a.severity === 'watch' ? '#fffbeb' : 'var(--theme-surface)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>
                      {a.title}
                    </h3>
                    <Badge variant={severityVariant(a.severity)} size="sm">
                      {t(`alerts.severity.${severityKey(a.severity)}`)}
                    </Badge>
                  </div>
                  {a.region && (
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      {a.region}
                    </p>
                  )}
                  <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                    {a.body}
                  </p>
                  <p className="text-xs mt-2" style={{ color: 'var(--theme-text-muted)' }}>
                    {t('alerts.source', { source: a.source })}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {fetchedAt && !loading && !error && (
            <p className="text-xs mt-3" style={{ color: 'var(--theme-text-muted)' }}>
              {t('alerts.updated', { time: formatDateTime(fetchedAt.toISOString(), i18n.language) })}
            </p>
          )}
        </CardContent>
      </section>
    </Card>
  );
});
AlertsSection.displayName = 'AlertsSection';
