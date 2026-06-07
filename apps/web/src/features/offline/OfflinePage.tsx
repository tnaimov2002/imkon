import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Wifi, WifiOff, RefreshCw, Download, HardDrive, Check,
  AlertTriangle, Info, Database, CloudOff,
  BookOpen, Activity, MapPin, FileText, Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { useOfflineCapabilities } from './useOfflineCapabilities';
import { useStorageEstimate } from './useStorageEstimate';
import { useCacheInventory } from './useCacheInventory';
import {
  useOfflineIntents,
  type OfflinePackageId,
  type OfflineSettingId,
} from './useOfflineIntents';
import { formatBytes } from './formatBytes';
import './offline.css';

/* ── Capability badge ── */
function CapabilityBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className="offline-capability">
      {ok ? (
        <Check className="h-4 w-4" style={{ color: 'var(--theme-success, #16a34a)' }} aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-4 w-4" style={{ color: 'var(--theme-warning, #d97706)' }} aria-hidden="true" />
      )}
      <span className="text-sm" style={{ color: 'var(--theme-text)' }}>{label}</span>
    </span>
  );
}

/* ── Real storage usage gauge (navigator.storage.estimate) ── */
function StorageGauge() {
  const { t, i18n } = useTranslation('offline');
  const { supported, loading, usage, quota, ratio, error, refresh } = useStorageEstimate();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <HardDrive className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('storage.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('storage.subtitle')}
            </p>
          </div>
          {supported && (
            <Button variant="ghost" size="sm" onClick={refresh} aria-label={t('storage.refresh')}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!supported ? (
          <div className="offline-notice" role="note">
            <Info className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('storage.unsupported')}
            </p>
          </div>
        ) : loading ? (
          <div className="flex items-center gap-2 py-4" aria-live="polite">
            <Loader2 className="h-4 w-4 offline-spin" aria-hidden="true" style={{ color: 'var(--theme-primary)' }} />
            <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('storage.loading')}
            </span>
          </div>
        ) : error ? (
          <div className="offline-notice offline-notice--warn" role="alert">
            <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-warning, #d97706)' }} aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text)' }}>{t('storage.error')}</p>
          </div>
        ) : (
          <div className="p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: 'var(--theme-text-secondary)' }}>{t('storage.used')}</span>
              <span style={{ color: 'var(--theme-text)' }}>
                {formatBytes(usage, i18n.language)}
                {quota !== null && ` / ${formatBytes(quota, i18n.language)}`}
              </span>
            </div>
            {ratio !== null ? (
              <div
                className="offline-gauge"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(ratio * 100)}
                aria-label={t('storage.gaugeLabel')}
              >
                <div
                  className="offline-gauge__fill"
                  style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%` }}
                />
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {t('storage.quotaUnknown')}
              </p>
            )}
            <p className="text-xs mt-2" style={{ color: 'var(--theme-text-muted)' }}>
              {t('storage.scopeNote')}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Real Cache Storage inventory ── */
function CacheInventory() {
  const { t, i18n } = useTranslation('offline');
  const { supported, loading, caches: cacheEntries, error, refresh } = useCacheInventory();

  const totalEntries = useMemo(
    () => cacheEntries.reduce((sum, c) => sum + c.entryCount, 0),
    [cacheEntries],
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <Database className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('cache.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('cache.subtitle')}
            </p>
          </div>
          {supported && (
            <Button variant="ghost" size="sm" onClick={refresh} aria-label={t('cache.refresh')}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!supported ? (
          <div className="offline-notice" role="note">
            <Info className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('cache.unsupported')}</p>
          </div>
        ) : loading ? (
          <div className="flex items-center gap-2 py-4" aria-live="polite">
            <Loader2 className="h-4 w-4 offline-spin" aria-hidden="true" style={{ color: 'var(--theme-primary)' }} />
            <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('cache.loading')}</span>
          </div>
        ) : error ? (
          <div className="offline-notice offline-notice--warn" role="alert">
            <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-warning, #d97706)' }} aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text)' }}>{t('cache.error')}</p>
          </div>
        ) : cacheEntries.length === 0 ? (
          <div className="text-center py-6">
            <CloudOff className="h-10 w-10 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
            <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{t('cache.emptyTitle')}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('cache.emptyBody')}</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {cacheEntries.map(entry => (
              <li
                key={entry.name}
                className="flex items-center gap-3 py-2 border-b last:border-0"
                style={{ borderColor: 'var(--theme-border-light)' }}
              >
                <Database className="h-4 w-4" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <span className="flex-1 text-sm font-mono truncate" style={{ color: 'var(--theme-text)' }}>
                  {entry.name}
                </span>
                <span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                  {t('cache.entries', { count: entry.entryCount })}
                </span>
                <span className="text-xs font-mono" style={{ color: 'var(--theme-text-muted)' }}>
                  {formatBytes(entry.byteSize, i18n.language)}
                </span>
              </li>
            ))}
            <li className="pt-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              {t('cache.total', { count: totalEntries })}
            </li>
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Pre-download intent list (honest: queues intent, downloads nothing yet) ── */
const PACKAGES: { id: OfflinePackageId; icon: typeof BookOpen }[] = [
  { id: 'education', icon: BookOpen },
  { id: 'health', icon: Activity },
  { id: 'maps', icon: MapPin },
  { id: 'docs', icon: FileText },
];

function PreDownloadSection({ offlineReady }: { offlineReady: boolean }) {
  const { t } = useTranslation('offline');
  const { isPackageQueued, togglePackage } = useOfflineIntents();

  const handleToggle = useCallback(
    (id: OfflinePackageId) => {
      const nowQueued = togglePackage(id);
      const name = t(`packages.${id}.name`);
      toast.success(nowQueued ? t('toast.queued', { name }) : t('toast.unqueued', { name }));
    },
    [togglePackage, t],
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <Download className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('download.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('download.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Honest banner: intents are saved, not actually downloaded yet. */}
        {!offlineReady && (
          <div className="offline-notice mb-4" role="note">
            <Info className="h-5 w-5 shrink-0" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('download.queueNote')}
            </p>
          </div>
        )}
        <ul className="grid sm:grid-cols-2 gap-3">
          {PACKAGES.map(({ id, icon: Icon }) => {
            const queued = isPackageQueued(id);
            return (
              <li
                key={id}
                className="rounded-xl border p-4"
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <div className="flex items-start gap-3">
                  <Icon className="h-6 w-6 mt-0.5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                  <div className="flex-1">
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {t(`packages.${id}.name`)}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      {t(`packages.${id}.desc`)}
                    </div>
                  </div>
                  {queued && (
                    <Badge variant="info" size="sm">
                      <Check className="h-3 w-3" aria-hidden="true" /> {t('download.queuedBadge')}
                    </Badge>
                  )}
                </div>
                <Button
                  variant={queued ? 'secondary' : 'outline'}
                  className="w-full mt-3"
                  onClick={() => handleToggle(id)}
                  aria-pressed={queued}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {queued ? t('download.remove') : t('download.queue')}
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

/* ── Offline behavior settings (real, persisted to localStorage) ── */
const SETTINGS: OfflineSettingId[] = ['autoCacheRefresh', 'lowDataMode', 'offlineNotices'];

function OfflineSettingsSection() {
  const { t } = useTranslation('offline');
  const { intents, setSetting } = useOfflineIntents();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <Database className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
            {t('settings.title')}
          </h2>
        </div>
      </CardHeader>
      <CardContent>
        <fieldset className="space-y-1 border-0 p-0 m-0">
          <legend className="sr-only">{t('settings.title')}</legend>
          {SETTINGS.map(id => {
            const checked = intents.settings[id];
            const labelId = `offline-setting-${id}-label`;
            const descId = `offline-setting-${id}-desc`;
            return (
              <div key={id} className="offline-toggle-row">
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-labelledby={labelId}
                  aria-describedby={descId}
                  onClick={() => setSetting(id, !checked)}
                  className={`offline-switch ${checked ? 'offline-switch--on' : ''}`}
                >
                  <span className="offline-switch__thumb" />
                </button>
                <span className="flex-1">
                  <span id={labelId} className="block text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                    {t(`settings.${id}.label`)}
                  </span>
                  <span id={descId} className="block text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    {t(`settings.${id}.desc`)}
                  </span>
                </span>
              </div>
            );
          })}
        </fieldset>
      </CardContent>
    </Card>
  );
}

export function OfflinePage() {
  const { t } = useTranslation('offline');
  const { isOnline, wasOffline, dismissReconnected } = useOfflineStatus();
  const caps = useOfflineCapabilities();
  const [capsExpanded, setCapsExpanded] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <WifiOff className="h-7 w-7 text-orange-500" aria-hidden="true" />
          {t('title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('subtitle')}
        </p>
      </div>

      {/* Connection status — announced via aria-live */}
      <div
        role="status"
        aria-live="polite"
        className="offline-status"
        data-online={isOnline}
      >
        {isOnline ? (
          <>
            <Wifi className="h-5 w-5" style={{ color: 'var(--theme-success, #16a34a)' }} aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{t('status.online')}</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('status.onlineDesc')}</p>
            </div>
            {wasOffline && (
              <Button variant="outline" size="sm" onClick={dismissReconnected}>
                <Check className="h-4 w-4" aria-hidden="true" /> {t('status.dismiss')}
              </Button>
            )}
          </>
        ) : (
          <>
            <WifiOff className="h-5 w-5" style={{ color: 'var(--theme-warning, #d97706)' }} aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{t('status.offline')}</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('status.offlineDesc')}</p>
            </div>
          </>
        )}
      </div>

      {/* Honest primary state: offline mode not yet enabled */}
      {!caps.offlineReady && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg shrink-0" style={{ background: 'var(--theme-primary-light)' }}>
                <CloudOff className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t('notReady.title')}
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                  {t('notReady.body')}
                </p>

                <button
                  type="button"
                  className="offline-disclosure mt-3"
                  onClick={() => setCapsExpanded(v => !v)}
                  aria-expanded={capsExpanded}
                  aria-controls="offline-capabilities"
                >
                  {capsExpanded ? t('notReady.hideDetails') : t('notReady.showDetails')}
                </button>

                {capsExpanded && (
                  <div id="offline-capabilities" className="mt-3 grid gap-2">
                    <CapabilityBadge ok={caps.serviceWorkerSupported} label={t('caps.serviceWorker')} />
                    <CapabilityBadge ok={caps.cacheStorageSupported} label={t('caps.cacheStorage')} />
                    <CapabilityBadge ok={caps.storageEstimateSupported} label={t('caps.storageEstimate')} />
                    <CapabilityBadge ok={caps.indexedDbSupported} label={t('caps.indexedDb')} />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <StorageGauge />
      <CacheInventory />
      <PreDownloadSection offlineReady={caps.offlineReady} />
      <OfflineSettingsSection />
    </div>
  );
}
