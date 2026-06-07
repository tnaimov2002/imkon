/**
 * InventorySection — real per-category record counts for the authenticated user
 * (GDPR Article 15, right of access). Counts come from live {count:'exact',
 * head:true} aggregates; null counts render an honest "unavailable" badge, not 0.
 */
import { useCallback, useEffect, useState, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, Database, Filter, ChevronDown, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import {
  fetchInventoryCounts,
  DATA_CATEGORY_KEYS,
  type CategoryCount,
  type DataCategoryKey,
} from '../lib/dataPortabilityApi';
import { CATEGORY_ICONS } from './categoryMeta';

interface InventorySectionProps {
  userId: string;
  headingId: string;
}

export function InventorySection({ userId, headingId }: InventorySectionProps) {
  const { t } = useTranslation('data-portability');
  const [counts, setCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState<DataCategoryKey | null>(null);
  const panelBaseId = useId();

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchInventoryCounts(userId);
      setCounts(data);
      // Honest: if every single category is unavailable, treat as load error.
      setError(data.every((c) => c.unavailable));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalRecords = counts
    .filter((c) => !c.unavailable && c.count !== null)
    .reduce((sum, c) => sum + (c.count ?? 0), 0);
  const availableCount = counts.filter((c) => !c.unavailable).length;
  const allEmpty =
    !loading && !error && counts.length > 0 && counts.every((c) => c.unavailable || c.count === 0);

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50">
            <Eye className="h-5 w-5 text-blue-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('inventory.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('inventory.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-2" aria-busy="true">
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-20" label={t('common.loading')} />
              ))}
            </div>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" label={t('common.loading')} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div role="alert" className="text-center py-8">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('inventory.loadError')}
            </p>
            <Button variant="outline" onClick={() => void load()}>
              {t('inventory.retry')}
            </Button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <Stat icon={Database} value={totalRecords.toLocaleString()} label={t('inventory.totalRecords')} />
              <Stat icon={Filter} value={availableCount.toString()} label={t('inventory.available')} />
              <Stat icon={Eye} value={DATA_CATEGORY_KEYS.length.toString()} label={t('inventory.categories')} />
            </div>

            {allEmpty && (
              <p className="text-sm text-center py-4" style={{ color: 'var(--theme-text-muted)' }}>
                {t('inventory.emptyAll')}
              </p>
            )}

            <ul className="space-y-2 list-none m-0 p-0">
              {counts.map((c) => {
                const Icon = CATEGORY_ICONS[c.key];
                const isOpen = expanded === c.key;
                const panelId = `${panelBaseId}-${c.key}`;
                return (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : c.key)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:shadow-sm min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
                      style={{
                        borderColor: isOpen ? 'var(--theme-primary)' : 'var(--theme-border)',
                        background: 'var(--theme-surface)',
                      }}
                    >
                      <Icon className="h-5 w-5 shrink-0 text-blue-500" aria-hidden="true" />
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                          {t(`category.${c.key}.label`)}
                        </span>
                        <span className="block text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {t(`category.${c.key}.desc`)}
                        </span>
                      </span>
                      <span className="text-right shrink-0">
                        {c.unavailable ? (
                          <Badge variant="warning" size="sm">{t('inventory.unavailable')}</Badge>
                        ) : (
                          <span className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                            {c.count}
                          </span>
                        )}
                      </span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 transition-transform"
                        aria-hidden="true"
                        style={{ color: 'var(--theme-text-muted)', transform: isOpen ? 'rotate(180deg)' : undefined }}
                      />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-label={t(`category.${c.key}.label`)}
                      hidden={!isOpen}
                      className="mt-2 p-3 rounded-xl border text-xs"
                      style={{ borderColor: 'var(--theme-primary)', background: 'var(--theme-primary-light)' }}
                    >
                      <p style={{ color: 'var(--theme-text)' }}>{t(`category.${c.key}.desc`)}</p>
                      <p className="mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                        {c.unavailable
                          ? t('inventory.unavailable')
                          : c.count === 0
                            ? t('inventory.empty')
                            : `${c.count} ${t('inventory.records')}`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Database; value: string; label: string }) {
  return (
    <div className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
      <Icon className={cn('h-5 w-5 mx-auto mb-1 text-blue-500')} aria-hidden="true" />
      <div className="font-bold text-lg" style={{ color: 'var(--theme-text)' }}>{value}</div>
      <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{label}</div>
    </div>
  );
}
