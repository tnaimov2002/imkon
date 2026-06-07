/**
 * RelationshipsSection — the grantor's OUTGOING delegations read live from
 * account_delegations. Revoking is a real status mutation (→ 'revoked') gated
 * behind a confirmation Dialog. Loading / error-retry / empty / pending-config
 * states are all explicit.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Clock, ShieldOff } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { toast } from 'sonner';
import {
  fetchOutgoingDelegations,
  revokeDelegation,
  type DelegationRow,
  type DelegationStatus,
} from '../lib/multiAccountApi';

interface RelationshipsSectionProps {
  userId: string;
  headingId: string;
  /** Bump to force a reload (e.g. after creating a new delegation). */
  reloadKey: number;
}

const STATUS_VARIANT: Record<DelegationStatus, 'warning' | 'success' | 'error' | 'default'> = {
  pending: 'warning',
  accepted: 'success',
  declined: 'error',
  revoked: 'default',
  expired: 'default',
};

export function RelationshipsSection({ userId, headingId, reloadKey }: RelationshipsSectionProps) {
  const { t, i18n } = useTranslation('multi-account');

  const [rows, setRows] = useState<DelegationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pendingConfig, setPendingConfig] = useState(false);

  const [target, setTarget] = useState<DelegationRow | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPendingConfig(false);
    const res = await fetchOutgoingDelegations(userId);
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
  }, [load, reloadKey]);

  const fmtDate = (iso: string | null): string => (iso ? new Date(iso).toLocaleDateString(i18n.language) : '—');

  const handleRevoke = async () => {
    if (!target) return;
    setRevokingId(target.id);
    const res = await revokeDelegation(target.id);
    setRevokingId(null);
    if (res.data) {
      toast.success(t('relationships.revoked'));
      setTarget(null);
      void load();
    } else {
      toast.error(res.error ?? t('relationships.revokeError'));
    }
  };

  const active = rows.filter((r) => r.status !== 'revoked' && r.status !== 'declined' && r.status !== 'expired');
  const inactive = rows.filter((r) => r.status === 'revoked' || r.status === 'declined' || r.status === 'expired');
  const ordered = [...active, ...inactive];

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <Users className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('relationships.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('relationships.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-24" label={t('page.loading')} />}

        {!loading && pendingConfig && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>
            {t('relationships.pendingConfig')}
          </p>
        )}

        {!loading && !pendingConfig && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('relationships.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('relationships.retry')}</Button>
          </div>
        )}

        {!loading && !pendingConfig && !error && ordered.length === 0 && (
          <div className="text-center py-6">
            <ShieldOff className="h-8 w-8 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{t('relationships.empty')}</p>
          </div>
        )}

        {!loading && !pendingConfig && !error && ordered.length > 0 && (
          <ul className="space-y-3 list-none m-0 p-0">
            {ordered.map((d) => {
              const dimmed = d.status === 'revoked' || d.status === 'declined' || d.status === 'expired';
              return (
                <li
                  key={d.id}
                  className="p-3 rounded-xl border"
                  style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)', opacity: dimmed ? 0.7 : 1 }}
                >
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {d.grantee_email ?? t('relationships.noEmail')}
                    </span>
                    <Badge variant={STATUS_VARIANT[d.status]} size="sm">{t(`status.${d.status}`)}</Badge>
                    <Badge variant="info" size="sm">{t(`guide.${d.relationship}.label`)}</Badge>
                    <Badge variant="default" size="sm">{t(`scope.${d.scope}.label`)}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs flex-wrap" style={{ color: 'var(--theme-text-muted)' }}>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" /> {t('relationships.created', { date: fmtDate(d.created_at) })}
                    </span>
                    {d.expires_at && <span>{t('relationships.expires', { date: fmtDate(d.expires_at) })}</span>}
                    {d.decided_at && <span>{t('relationships.decided', { date: fmtDate(d.decided_at) })}</span>}
                  </div>
                  {!dimmed && (
                    <div className="mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        isLoading={revokingId === d.id}
                        onClick={() => setTarget(d)}
                      >
                        <ShieldOff className="h-4 w-4" aria-hidden="true" /> {t('relationships.revoke')}
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <Dialog
        isOpen={target !== null}
        onClose={() => setTarget(null)}
        title={t('relationships.revokeConfirmTitle')}
        description={
          target
            ? t('relationships.revokeConfirmBody', {
                email: target.grantee_email ?? t('relationships.noEmail'),
                scope: t(`scope.${target.scope}.label`),
              })
            : ''
        }
        size="md"
      >
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setTarget(null)}>{t('relationships.revokeCancel')}</Button>
          <Button
            variant="destructive"
            isLoading={revokingId !== null}
            disabled={revokingId !== null}
            onClick={() => void handleRevoke()}
          >
            {revokingId !== null ? t('relationships.revoking') : t('relationships.revokeCta')}
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}
