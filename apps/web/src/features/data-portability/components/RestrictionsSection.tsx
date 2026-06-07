/**
 * RestrictionsSection — GDPR Article 18/21 (restriction of / objection to
 * processing). Toggles persist into prefs.privacy_restrictions via the
 * accessibility-prefs RPC and hydrate from it on load. Sensitive categories
 * default OFF (opt-in consent). "On" here means RESTRICTED (processing blocked).
 */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Ban, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  loadRestrictions,
  saveRestrictions,
  RESTRICTION_KEYS,
  DEFAULT_RESTRICTIONS,
  type PrivacyRestrictions,
  type RestrictionKey,
} from '../lib/dataPortabilityApi';

interface RestrictionsSectionProps {
  headingId: string;
}

export function RestrictionsSection({ headingId }: RestrictionsSectionProps) {
  const { t } = useTranslation('data-portability');
  const [restrictions, setRestrictions] = useState<PrivacyRestrictions>({ ...DEFAULT_RESTRICTIONS });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const res = await loadRestrictions();
    if (res.error && !res.backendMissing) setError(true);
    setRestrictions(res.data);
    setDirty(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = (key: RestrictionKey) => {
    setRestrictions((prev) => ({ ...prev, [key]: !prev[key] }));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveRestrictions(restrictions);
    setSaving(false);
    if (res.ok) {
      setDirty(false);
      toast.success(t('restrictions.saved'));
    } else {
      toast.error(res.error ?? t('restrictions.saveError'));
    }
  };

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50">
            <Ban className="h-5 w-5 text-purple-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('restrictions.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('restrictions.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {RESTRICTION_KEYS.map((k) => <Skeleton key={k} className="h-16" label={t('common.loading')} />)}
          </div>
        )}

        {!loading && error && (
          <div role="alert" className="text-center py-6">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('restrictions.loadError')}</p>
            <Button variant="outline" onClick={() => void load()}>{t('common.retry')}</Button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="space-y-3">
              {RESTRICTION_KEYS.map((key) => {
                const on = restrictions[key];
                return (
                  <div key={key} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                    <div className="flex-1">
                      <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`restrictions.items.${key}.label`)}</div>
                      <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`restrictions.items.${key}.desc`)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      role="switch"
                      aria-checked={on}
                      aria-label={`${t(`restrictions.items.${key}.label`)} — ${on ? t('restrictions.onLabel') : t('restrictions.offLabel')}`}
                      className={cn(
                        'relative w-12 h-7 rounded-full flex items-center px-1 transition-colors shrink-0 min-h-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2',
                        on ? 'bg-purple-600 justify-end' : 'bg-gray-300 justify-start',
                      )}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={handleSave} isLoading={saving} disabled={!dirty || saving}>
                {saving ? t('restrictions.saving') : t('restrictions.save')}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
