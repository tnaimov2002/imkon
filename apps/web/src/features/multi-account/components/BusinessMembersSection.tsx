/**
 * BusinessMembersSection — the user's real tenant memberships read from
 * ent_tenant_users; for each tenant the co-members are loaded too. Adding a
 * member requires a server-side / admin flow that the portal does not yet expose
 * here, so instead of a dead "Add" button we show an honest instruction. No
 * fabricated members. Loading / error-retry / empty / pending-config states.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Info } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  fetchTenantMemberships,
  fetchTenantCoMembers,
  type TenantMemberRow,
} from '../lib/multiAccountApi';

interface BusinessMembersSectionProps {
  userId: string;
  headingId: string;
}

interface TenantGroup {
  tenantId: string;
  myRole: string | null;
  members: TenantMemberRow[];
}

export function BusinessMembersSection({ userId, headingId }: BusinessMembersSectionProps) {
  const { t, i18n } = useTranslation('multi-account');

  const [groups, setGroups] = useState<TenantGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pendingConfig, setPendingConfig] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPendingConfig(false);

    const mine = await fetchTenantMemberships(userId);
    if (mine.backendMissing) {
      setPendingConfig(true);
      setGroups([]);
      setLoading(false);
      return;
    }
    if (mine.error) {
      setError(true);
      setGroups([]);
      setLoading(false);
      return;
    }

    const tenantIds = Array.from(
      new Set(mine.data.map((m) => m.tenant_id).filter((id): id is string => !!id)),
    );
    const built: TenantGroup[] = [];
    for (const tenantId of tenantIds) {
      const myMembership = mine.data.find((m) => m.tenant_id === tenantId);
      const co = await fetchTenantCoMembers(tenantId);
      built.push({
        tenantId,
        myRole: myMembership?.role ?? null,
        members: co.error ? (myMembership ? [myMembership] : []) : co.data,
      });
    }
    setGroups(built);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const fmtDate = (iso: string | null): string => (iso ? new Date(iso).toLocaleDateString(i18n.language) : '—');
  const shortId = (id: string | null): string => (id ? id.slice(0, 8) : '—');

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50">
            <Building2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('business.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('business.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-24" label={t('page.loading')} />}

        {!loading && pendingConfig && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('business.pendingConfig')}</p>
        )}

        {!loading && !pendingConfig && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('business.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('business.retry')}</Button>
          </div>
        )}

        {!loading && !pendingConfig && !error && groups.length === 0 && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('business.empty')}</p>
        )}

        {!loading && !pendingConfig && !error && groups.length > 0 && (
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group.tenantId} className="rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex items-center justify-between gap-2 p-3 border-b" style={{ borderColor: 'var(--theme-border-light)' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                    {t('business.tenant')} · {shortId(group.tenantId)}
                  </span>
                  {group.myRole && <Badge variant="success" size="sm">{t('business.yourRole', { role: group.myRole })}</Badge>}
                </div>
                <ul className="divide-y list-none m-0 p-0" style={{ borderColor: 'var(--theme-border-light)' }}>
                  {group.members.map((m, idx) => (
                    <li key={m.id ?? `${group.tenantId}-${idx}`} className="flex items-center gap-3 p-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm font-bold text-emerald-700" aria-hidden="true">
                        {shortId(m.user_id).charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate" style={{ color: 'var(--theme-text)' }}>{shortId(m.user_id)}</div>
                        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('business.joined', { date: fmtDate(m.joined_at) })}</div>
                      </div>
                      {m.role && <Badge variant="info" size="sm">{m.role}</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex items-start gap-2 p-2 rounded-lg bg-blue-50">
              <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-xs text-blue-800">{t('business.addMemberInfo')}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
