import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, UserRound, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchContacts, type EmergencyContact } from './crisisApi';

export function EmergencyContactsList() {
  const { t } = useTranslation('crisis');
  const { user } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchContacts(user.id);
      setContacts(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'load failed');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-50">
            <UserRound className="h-5 w-5 text-rose-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('contacts.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('contacts.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2" aria-hidden="true">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
            <p className="text-sm text-red-800">{t('contacts.loadError')}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={load}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </div>
        ) : contacts.length === 0 ? (
          <p className="text-sm py-2" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('contacts.empty')}
          </p>
        ) : (
          <ul className="space-y-2 list-none p-0">
            {contacts.map((c) => (
              <li key={c.id}>
                <a
                  href={`tel:${c.phone}`}
                  aria-label={t('contacts.callLabel', { name: c.name })}
                  className="flex items-center gap-3 p-3 rounded-xl border min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0050b3] focus-visible:ring-offset-2 hover:bg-gray-50"
                  style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                >
                  <Phone className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                  <span className="flex-1 min-w-0">
                    <span className="font-medium block" style={{ color: 'var(--theme-text)' }}>
                      {c.name}
                    </span>
                    <span className="text-sm block tabular-nums" style={{ color: 'var(--theme-text-muted)' }}>
                      {c.phone}
                      {c.relationship ? ` • ${c.relationship}` : ''}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    {c.is_primary && <Badge variant="info" size="sm">{t('contacts.primary')}</Badge>}
                    {c.notify_on_crisis && (
                      <Badge variant="success" size="sm">{t('contacts.notify')}</Badge>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
