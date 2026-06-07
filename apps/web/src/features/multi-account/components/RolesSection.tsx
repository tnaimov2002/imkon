/**
 * RolesSection — the current user's real platform roles: id_user_roles joined
 * client-side to id_roles (both read-only reference tables). No fabricated roles;
 * empty / error / loading states are explicit.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BadgeCheck } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchUserRoles, type UserRoleWithDefinition } from '../lib/multiAccountApi';

interface RolesSectionProps {
  userId: string;
  headingId: string;
}

export function RolesSection({ userId, headingId }: RolesSectionProps) {
  const { t, i18n } = useTranslation('multi-account');

  const [rows, setRows] = useState<UserRoleWithDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pendingConfig, setPendingConfig] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPendingConfig(false);
    const res = await fetchUserRoles(userId);
    if (res.backendMissing) {
      setPendingConfig(true);
    } else if (res.error) {
      setError(true);
    }
    setRows(res.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const fmtDate = (iso: string | null): string => (iso ? new Date(iso).toLocaleDateString(i18n.language) : '—');

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-violet-50">
            <BadgeCheck className="h-5 w-5 text-violet-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('roles.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('roles.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-16" label={t('page.loading')} />}

        {!loading && (pendingConfig || (!error && rows.length === 0)) && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('roles.empty')}</p>
        )}

        {!loading && !pendingConfig && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('roles.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('roles.retry')}</Button>
          </div>
        )}

        {!loading && !pendingConfig && !error && rows.length > 0 && (
          <ul className="space-y-2 list-none m-0 p-0">
            {rows.map((r, idx) => (
              <li key={`${r.userRole.role_id}-${idx}`} className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                    {r.role?.name ?? `#${r.userRole.role_id}`}
                  </div>
                  {r.role?.description && (
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{r.role.description}</div>
                  )}
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('roles.granted', { date: fmtDate(r.userRole.granted_at) })}</div>
                </div>
                <Badge variant="info" size="sm">{r.role?.name ?? r.userRole.role_id}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
