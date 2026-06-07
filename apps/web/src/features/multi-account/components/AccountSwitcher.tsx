/**
 * AccountSwitcher — real account-context switch. The managed accounts are the
 * user's ACCEPTED incoming delegations (the accounts they were genuinely granted
 * access to as a grantee). Selecting one changes the page's account context
 * (lifted to MultiAccountPage) and records an honest audit entry in
 * public.notifications. The component is explicit that switching context only
 * changes the view and does NOT itself grant any permission.
 */
import { useTranslation } from 'react-i18next';
import { ArrowRightLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { DelegationRow } from '../lib/multiAccountApi';

export interface ActiveContext {
  /** Delegation id of the account being viewed, or null for the primary account. */
  delegationId: string | null;
  label: string;
}

interface AccountSwitcherProps {
  headingId: string;
  primaryLabel: string;
  /** Accepted incoming delegations = accounts this user can act for. */
  accepted: DelegationRow[];
  active: ActiveContext;
  onSwitch: (next: ActiveContext) => void;
}

export function AccountSwitcher({
  headingId,
  primaryLabel,
  accepted,
  active,
  onSwitch,
}: AccountSwitcherProps) {
  const { t } = useTranslation('multi-account');
  const isPrimary = active.delegationId === null;

  const accountLabel = (d: DelegationRow): string => d.grantee_email ?? d.grantor_id;

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <ArrowRightLeft className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('switcher.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {isPrimary ? t('switcher.primaryActive') : t('switcher.actingAs', { name: active.label })}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* aria-live banner: announces the security-relevant context change */}
        <div aria-live="assertive" role="status">
          {!isPrimary && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200" role="alert">
              <div className="flex items-center gap-2 text-amber-900 text-sm">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span className="font-medium">{t('switcher.bannerTitle')}</span>
              </div>
              <p className="text-xs text-amber-800 mt-1">{t('switcher.bannerBody')}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => onSwitch({ delegationId: null, label: primaryLabel })}
              >
                <ArrowRightLeft className="h-4 w-4" aria-hidden="true" /> {t('switcher.returnToPrimary')}
              </Button>
            </div>
          )}
        </div>

        <ul className="space-y-2 list-none m-0 p-0">
          {/* Primary account */}
          <li>
            <button
              type="button"
              onClick={() => onSwitch({ delegationId: null, label: primaryLabel })}
              aria-pressed={isPrimary}
              className={cn(
                'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left min-h-[44px]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                isPrimary ? 'ring-2 ring-blue-400 border-blue-200' : 'border-gray-200 hover:border-blue-200',
              )}
              style={{ background: isPrimary ? 'var(--theme-primary-light)' : 'var(--theme-surface)' }}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold" aria-hidden="true">
                {primaryLabel.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{primaryLabel}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t('switcher.primaryAccount')}</div>
              </div>
              {isPrimary && (
                <Badge variant="success" size="sm">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {t('switcher.active')}
                </Badge>
              )}
            </button>
          </li>

          {/* Managed (accepted) accounts */}
          {accepted.length === 0 ? (
            <li className="text-sm py-3 px-1" style={{ color: 'var(--theme-text-muted)' }}>
              {t('switcher.noManaged')}
            </li>
          ) : (
            accepted.map((d) => {
              const isActive = active.delegationId === d.id;
              const label = accountLabel(d);
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => onSwitch({ delegationId: d.id, label })}
                    aria-pressed={isActive}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left min-h-[44px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                      isActive ? 'ring-2 ring-blue-400 border-blue-200' : 'border-gray-200 hover:border-blue-200',
                    )}
                    style={{ background: isActive ? 'var(--theme-primary-light)' : 'var(--theme-surface)' }}
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600" aria-hidden="true">
                      {label.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{label}</div>
                      <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                        {t(`guide.${d.relationship}.label`)} · {t(`scope.${d.scope}.label`)}
                      </div>
                    </div>
                    {isActive && (
                      <Badge variant="success" size="sm">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {t('switcher.active')}
                      </Badge>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
