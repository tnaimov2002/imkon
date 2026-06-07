/**
 * AuditLogSection — the honest audit surface. The audit.* schema is NOT
 * PostgREST-exposed, so context switches and consent decisions are recorded in
 * public.notifications (type 'system') and read back here. No fabricated audit
 * entries: an empty log shows an honest empty state. Decorative icons are
 * aria-hidden; the event type/title is conveyed in visible + accessible text.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, Info } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchAuditEvents, type NotificationRow } from '../lib/multiAccountApi';

interface AuditLogSectionProps {
  userId: string;
  headingId: string;
  reloadKey: number;
}

export function AuditLogSection({ userId, headingId, reloadKey }: AuditLogSectionProps) {
  const { t, i18n } = useTranslation('multi-account');

  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const res = await fetchAuditEvents(userId);
    if (res.error && !res.backendMissing) setError(true);
    setRows(res.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  const fmtDateTime = (iso: string): string => new Date(iso).toLocaleString(i18n.language);

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100">
            <Eye className="h-5 w-5 text-gray-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('audit.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('audit.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-start gap-2 p-2 rounded-lg bg-blue-50">
          <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-xs text-blue-800">{t('audit.note')}</p>
        </div>

        {loading && <Skeleton className="h-16" label={t('page.loading')} />}

        {!loading && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('audit.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('audit.retry')}</Button>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('audit.empty')}</p>
        )}

        {!loading && !error && rows.length > 0 && (
          <ul className="space-y-2 list-none m-0 p-0">
            {rows.map((log) => (
              <li
                key={log.id}
                className="flex items-start gap-3 p-2 rounded-lg text-xs"
                style={{ background: 'var(--theme-surface-2)' }}
              >
                <Info className="h-3.5 w-3.5 mt-0.5 text-gray-500 shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{log.title}</div>
                  <div style={{ color: 'var(--theme-text-secondary)' }}>{log.body}</div>
                </div>
                <time
                  dateTime={log.created_at}
                  className="shrink-0"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {fmtDateTime(log.created_at)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
