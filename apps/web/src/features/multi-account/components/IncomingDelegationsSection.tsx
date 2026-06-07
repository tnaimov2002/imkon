/**
 * IncomingDelegationsSection — the grantee's INCOMING consent requests, read live
 * from account_delegations (grantee_id = me). Accept/Decline are REAL status
 * mutations (RLS only permits the grantee to set accepted/declined). Accepting a
 * sensitive scope (medical / financial / full) is gated behind a confirmation
 * Dialog AND a real re-auth step (password re-entry) before the grant is written.
 *
 * NOTE: auth.users / a public profile-by-id view are not PostgREST-exposed, so we
 * cannot resolve the requester's display name. We honestly show the requester id
 * plus the human-readable message/relationship/scope the grantor provided.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, UserCheck, Shield, CheckCircle2, X, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { toast } from 'sonner';
import {
  fetchIncomingDelegations,
  decideDelegation,
  isSensitiveScope,
  type DelegationRow,
} from '../lib/multiAccountApi';
import { ReauthDialog } from './ReauthDialog';

interface IncomingDelegationsSectionProps {
  userId: string;
  headingId: string;
  reloadKey: number;
  /** Lets the page refresh the switcher when an accept changes accepted set. */
  onChanged: () => void;
}

type Decision = 'accepted' | 'declined';

export function IncomingDelegationsSection({
  userId,
  headingId,
  reloadKey,
  onChanged,
}: IncomingDelegationsSectionProps) {
  const { t } = useTranslation('multi-account');

  const [rows, setRows] = useState<DelegationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pendingConfig, setPendingConfig] = useState(false);

  // Confirmation dialog state.
  const [confirm, setConfirm] = useState<{ row: DelegationRow; decision: Decision } | null>(null);
  // Re-auth dialog (only for accepting sensitive scopes).
  const [reauthOpen, setReauthOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    setPendingConfig(false);
    const res = await fetchIncomingDelegations(userId);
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

  const pending = rows.filter((r) => r.status === 'pending');

  const applyDecision = useCallback(
    async (row: DelegationRow, decision: Decision) => {
      setBusyId(row.id);
      const res = await decideDelegation(row.id, decision);
      setBusyId(null);
      if (res.data) {
        toast.success(decision === 'accepted' ? t('incoming.accepted') : t('incoming.declined'));
        setConfirm(null);
        void load();
        onChanged();
      } else {
        toast.error(res.error ?? t('incoming.decideError'));
      }
    },
    [load, onChanged, t],
  );

  // Confirm button inside the confirmation dialog.
  const handleConfirm = async () => {
    if (!confirm) return;
    const { row, decision } = confirm;
    // Accepting a sensitive scope requires re-auth before the grant is written.
    if (decision === 'accepted' && isSensitiveScope(row.scope)) {
      setReauthOpen(true);
      return;
    }
    await applyDecision(row, decision);
  };

  const handleReauthConfirmed = async () => {
    setReauthOpen(false);
    if (confirm) {
      await applyDecision(confirm.row, confirm.decision);
    }
  };

  const needsReauth = confirm?.decision === 'accepted' && confirm ? isSensitiveScope(confirm.row.scope) : false;

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-50">
            <KeyRound className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('incoming.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('incoming.subtitle')}</p>
          </div>
          {pending.length > 0 && (
            <Badge variant="warning" size="sm" className="ml-auto">{t('incoming.newBadge', { count: pending.length })}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-24" label={t('page.loading')} />}

        {!loading && pendingConfig && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>{t('incoming.pendingConfig')}</p>
        )}

        {!loading && !pendingConfig && error && (
          <div role="alert" className="text-center py-6">
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('incoming.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('incoming.retry')}</Button>
          </div>
        )}

        {!loading && !pendingConfig && !error && pending.length === 0 && (
          <div className="text-center py-6">
            <Shield className="h-8 w-8 text-gray-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{t('incoming.empty')}</p>
          </div>
        )}

        {!loading && !pendingConfig && !error && pending.length > 0 && (
          <ul className="space-y-3 list-none m-0 p-0">
            {pending.map((d) => {
              const sensitive = isSensitiveScope(d.scope);
              return (
                <li key={d.id} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <UserCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {t('incoming.from', { id: d.grantor_id.slice(0, 8) })}
                    </span>
                    <Badge variant="warning" size="sm">{t('status.pending')}</Badge>
                    <Badge variant="info" size="sm">{t(`guide.${d.relationship}.label`)}</Badge>
                  </div>
                  <p className="text-xs mb-1" style={{ color: 'var(--theme-text-secondary)' }}>
                    {t('incoming.requestedScope', { scope: t(`scope.${d.scope}.label`) })}
                  </p>
                  <p className="text-xs mb-2" style={{ color: 'var(--theme-text-muted)' }}>
                    <span className="font-medium">{t('incoming.messageLabel')} </span>
                    {d.message ? d.message : t('incoming.noMessage')}
                  </p>
                  {sensitive && (
                    <p className="text-xs mb-2 flex items-start gap-1 text-amber-800">
                      <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{t('incoming.sensitiveNotice')}</span>
                    </p>
                  )}
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant="default"
                      className="flex-1"
                      isLoading={busyId === d.id}
                      onClick={() => setConfirm({ row: d, decision: 'accepted' })}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('incoming.accept')}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      isLoading={busyId === d.id}
                      onClick={() => setConfirm({ row: d, decision: 'declined' })}
                    >
                      <X className="h-4 w-4" aria-hidden="true" /> {t('incoming.decline')}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {/* Confirmation dialog */}
      <Dialog
        isOpen={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm?.decision === 'accepted' ? t('incoming.accept') : t('incoming.decline')}
        description={confirm ? t(`scope.${confirm.row.scope}.consequence`) : ''}
        size="md"
      >
        <div className="space-y-4">
          {needsReauth && (
            <p className="text-xs flex items-start gap-1 text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{t('incoming.sensitiveNotice')}</span>
            </p>
          )}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setConfirm(null)}>{t('add.cancel')}</Button>
            <Button
              variant={confirm?.decision === 'accepted' ? 'default' : 'destructive'}
              isLoading={busyId !== null}
              disabled={busyId !== null}
              onClick={() => void handleConfirm()}
            >
              {busyId !== null
                ? t('incoming.deciding')
                : confirm?.decision === 'accepted'
                  ? t('incoming.accept')
                  : t('incoming.decline')}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Re-auth dialog (sensitive accept) */}
      <ReauthDialog
        isOpen={reauthOpen}
        onClose={() => setReauthOpen(false)}
        onConfirmed={() => void handleReauthConfirmed()}
      />
    </Card>
  );
}
