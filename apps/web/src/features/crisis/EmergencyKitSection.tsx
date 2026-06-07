import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Zap, CheckCircle2, Square, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { UseEmergencyPlan } from './useEmergencyPlan';

interface Props {
  controller: UseEmergencyPlan;
}

export function EmergencyKitSection({ controller }: Props) {
  const { t } = useTranslation('crisis');
  const { plan, loadState, reload, toggleKitItem } = controller;
  // Track which item is mid-flight to disable just that control.
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const onToggle = useCallback(
    async (key: string, currentChecked: boolean) => {
      setPendingKey(key);
      const ok = await toggleKitItem(key, !currentChecked);
      setPendingKey(null);
      if (!ok) {
        toast.error(t('kit.saveError'));
      }
    },
    [toggleKitItem, t],
  );

  const doneCount = plan.supplies_checklist.filter((k) => k.checked).length;
  const total = plan.supplies_checklist.length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-50">
            <Zap className="h-5 w-5 text-orange-600" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('kit.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('kit.subtitle')}
            </p>
          </div>
          {loadState === 'loaded' && (
            <Badge variant={doneCount === total ? 'success' : 'warning'} size="sm">
              {t('kit.progress', { done: doneCount, total })}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loadState === 'loading' || loadState === 'idle' ? (
          <div className="grid sm:grid-cols-2 gap-2" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : loadState === 'unauthenticated' ? (
          <p className="text-sm py-2" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('kit.authRequired')}
          </p>
        ) : loadState === 'error' ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
            <p className="text-sm text-red-800">{t('kit.loadError')}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </div>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-2 list-none p-0">
            {plan.supplies_checklist.map((item) => {
              const label = t(`kit.items.${item.key}`);
              const isPending = pendingKey === item.key;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.checked}
                    aria-label={
                      item.checked
                        ? t('kit.checkedLabel', { item: label })
                        : t('kit.uncheckedLabel', { item: label })
                    }
                    disabled={isPending}
                    onClick={() => onToggle(item.key, item.checked)}
                    className={cn(
                      'flex items-center gap-2 p-3 rounded-lg w-full text-left min-h-[44px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0050b3] focus-visible:ring-offset-2',
                      'disabled:opacity-60 disabled:cursor-wait',
                      item.checked ? 'bg-emerald-50 hover:bg-emerald-100' : 'hover:bg-gray-100',
                    )}
                    style={!item.checked ? { background: 'var(--theme-surface-2)' } : undefined}
                  >
                    {item.checked ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <Square className="h-5 w-5 text-gray-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-sm" style={{ color: 'var(--theme-text)' }}>
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
