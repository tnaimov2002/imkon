import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Palette, Sun, Eye, Monitor, Clock, RotateCcw, Check, Sparkles,
  Cloud, CloudOff, Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Dialog } from '@/components/ui/Dialog';
import { useTheme, THEMES, type ThemeId, type AutoMode } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { useThemePersistence, type ThemeSyncStatus } from './useThemePersistence';
import './theme-settings.css';

const HOURS_IN_DAY = 24;

const THEME_PREVIEWS: Record<ThemeId, { bg: string; surface: string; text: string; primary: string; accent: string }> = {
  light: { bg: '#ffffff', surface: '#f9fafb', text: '#111827', primary: '#0050b3', accent: '#e6f0ff' },
  dark: { bg: '#0a0a0a', surface: '#141414', text: '#f5f5f5', primary: '#5b8cff', accent: '#1a2744' },
  'high-contrast': { bg: '#000000', surface: '#111111', text: '#ffffff', primary: '#ffff00', accent: '#1a1a00' },
  sepia: { bg: '#f5e6d3', surface: '#faf3eb', text: '#3e2723', primary: '#6d4c41', accent: '#efebe9' },
  'low-blue': { bg: '#1a1410', surface: '#241e18', text: '#e8ddd0', primary: '#d4a574', accent: '#2a1f14' },
  dyslexia: { bg: '#faf8f0', surface: '#fffcf5', text: '#1a1a1a', primary: '#0050b3', accent: '#e6f0ff' },
  calm: { bg: '#f0f4f3', surface: '#f8faf9', text: '#1a2e28', primary: '#2d6a4f', accent: '#d8f3dc' },
  focus: { bg: '#fafafa', surface: '#ffffff', text: '#0a0a0a', primary: '#0050b3', accent: '#e6f0ff' },
};

function ThemePreviewCard({
  themeId, isActive, onClick,
}: { themeId: ThemeId; isActive: boolean; onClick: () => void }) {
  const { t } = useTranslation('theme-settings');
  const meta = THEMES.find(th => th.id === themeId)!;
  const preview = THEME_PREVIEWS[themeId];
  const name = t(`names.${themeId}`);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('theme-preview-card', isActive && 'theme-preview-card--active')}
      aria-label={t('previewAria', { name })}
      aria-pressed={isActive}
    >
      <div className="theme-preview-card__preview" style={{ backgroundColor: preview.bg }}>
        <div className="theme-preview-card__header" style={{ backgroundColor: preview.primary }}>
          <div className="theme-preview-card__dots">
            <span style={{ backgroundColor: 'rgba(255,255,255,0.5)' }} />
            <span style={{ backgroundColor: 'rgba(255,255,255,0.5)' }} />
            <span style={{ backgroundColor: 'rgba(255,255,255,0.5)' }} />
          </div>
        </div>
        <div className="theme-preview-card__body">
          <div className="theme-preview-card__sidebar" style={{ backgroundColor: preview.surface }}>
            <div style={{ backgroundColor: preview.accent, height: 6, width: '80%', borderRadius: 2 }} />
            <div style={{ backgroundColor: preview.accent, height: 4, width: '60%', borderRadius: 2 }} />
            <div style={{ backgroundColor: preview.accent, height: 4, width: '70%', borderRadius: 2 }} />
          </div>
          <div className="theme-preview-card__content">
            <div style={{ backgroundColor: preview.text, height: 6, width: '60%', borderRadius: 2, opacity: 0.8 }} />
            <div style={{ backgroundColor: preview.text, height: 4, width: '90%', borderRadius: 2, opacity: 0.3 }} />
            <div style={{ backgroundColor: preview.text, height: 4, width: '75%', borderRadius: 2, opacity: 0.3 }} />
            <div style={{ backgroundColor: preview.primary, height: 8, width: '40%', borderRadius: 3, marginTop: 4 }} />
          </div>
        </div>
      </div>

      <div className="theme-preview-card__info">
        <span className="theme-preview-card__emoji" aria-hidden="true">{meta.emoji}</span>
        <span className="theme-preview-card__name">{name}</span>
        {isActive && <Check className="h-4 w-4 text-green-500" aria-hidden="true" />}
      </div>
    </button>
  );
}

/** Honest cross-device sync indicator — never claims a save it didn't make. */
function SyncStatusChip({ status }: { status: ThemeSyncStatus }) {
  const { t } = useTranslation('theme-settings');

  if (status === 'signed-out') return null;

  const map: Record<
    Exclude<ThemeSyncStatus, 'signed-out'>,
    { icon: typeof Cloud; label: string; tone: string }
  > = {
    checking: { icon: Loader2, label: t('sync.checking'), tone: 'var(--theme-text-muted)' },
    syncing: { icon: Loader2, label: t('sync.syncing'), tone: 'var(--theme-primary)' },
    synced: { icon: Cloud, label: t('sync.synced'), tone: 'var(--theme-primary)' },
    'local-only': { icon: CloudOff, label: t('sync.localOnly'), tone: 'var(--theme-text-secondary)' },
    error: { icon: CloudOff, label: t('sync.error'), tone: 'var(--theme-text-secondary)' },
  };

  const entry = map[status];
  const Icon = entry.icon;
  const spinning = status === 'checking' || status === 'syncing';

  return (
    <span className="theme-sync-chip" style={{ color: entry.tone }}>
      <Icon
        className={cn('h-3.5 w-3.5', spinning && 'theme-sync-chip__spin')}
        aria-hidden="true"
      />
      <span>{entry.label}</span>
    </span>
  );
}

export function ThemeSettingsPage() {
  const { t } = useTranslation('theme-settings');
  const { theme, config, setTheme, setAutoMode, updateConfig } = useTheme();
  const { status, remoteConfig, persist } = useThemePersistence();

  const [resetOpen, setResetOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  // One-time hydration from a real Supabase row, if the schema supports it.
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    if (status === 'synced' && remoteConfig) {
      hydratedRef.current = true;
      updateConfig(remoteConfig);
    }
  }, [status, remoteConfig, updateConfig]);

  // Forward-compatible persistence: push config to Supabase when possible.
  // No-op (honest) until the theme column ships; localStorage always works.
  useEffect(() => {
    persist(config);
  }, [config, persist]);

  const announce = useCallback((message: string) => {
    // Clear first so identical consecutive messages still re-announce.
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const handleSelectTheme = useCallback(
    (themeId: ThemeId) => {
      setTheme(themeId);
      const name = t(`names.${themeId}`);
      toast.success(t('toast.applied', { name }));
      announce(t('aria.applied', { name }));
    },
    [setTheme, t, announce],
  );

  const handleAutoMode = useCallback(
    (mode: AutoMode) => {
      setAutoMode(mode);
      const label = t(`mode.${mode}.label`);
      toast.success(t('toast.modeChanged', { mode: label }));
      announce(t('aria.modeChanged', { mode: label }));
    },
    [setAutoMode, t, announce],
  );

  const confirmReset = useCallback(() => {
    setTheme('light');
    setAutoMode('off');
    setResetOpen(false);
    toast.success(t('toast.reset'));
    announce(t('aria.reset'));
  }, [setTheme, setAutoMode, t, announce]);

  const themeOptions = THEMES.map(th => ({
    value: th.id,
    label: `${th.emoji} ${t(`names.${th.id}`)}`,
  }));
  const hourOptions = Array.from({ length: HOURS_IN_DAY }, (_, i) => ({
    value: String(i),
    label: `${String(i).padStart(2, '0')}:00`,
  }));

  const autoModes: { mode: AutoMode; icon: typeof Palette }[] = [
    { mode: 'off', icon: Palette },
    { mode: 'system', icon: Monitor },
    { mode: 'time', icon: Clock },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Visually-hidden live region for screen-reader confirmation */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Palette className="h-7 w-7 text-purple-500" aria-hidden="true" />
          {t('title')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('subtitle')}
        </p>
        <div className="mt-2">
          <SyncStatusChip status={status} />
        </div>
        {status === 'local-only' && (
          <p className="mt-1 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('sync.localOnlyHint')}
          </p>
        )}
      </div>

      {/* Live Preview Notice */}
      <div
        className="rounded-xl p-4 flex items-center gap-3"
        style={{ background: 'var(--theme-primary-light)', border: '1px solid var(--theme-border)' }}
      >
        <Sparkles className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
        <p className="text-sm" style={{ color: 'var(--theme-text)' }}>
          {t('livePreview')}
        </p>
      </div>

      {/* Auto Mode Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
              <Monitor className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('autoSwitching')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('autoSwitchingDesc')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="group"
            aria-label={t('autoSwitching')}
          >
            {autoModes.map(({ mode, icon: ModeIcon }) => {
              const isActive = config.autoMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleAutoMode(mode)}
                  aria-pressed={isActive}
                  className={cn(
                    'theme-mode-btn p-4 rounded-xl text-left transition-all border',
                    isActive ? 'ring-2 ring-blue-400' : '',
                  )}
                  style={{
                    background: isActive ? 'var(--theme-primary-light)' : 'var(--theme-surface)',
                    borderColor: isActive ? 'var(--theme-primary)' : 'var(--theme-border)',
                  }}
                >
                  <ModeIcon className="h-5 w-5 mb-2" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {t(`mode.${mode}.label`)}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                    {t(`mode.${mode}.desc`)}
                  </div>
                </button>
              );
            })}
          </div>

          {config.autoMode === 'time' && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Select
                label={t('dayTheme')}
                options={themeOptions}
                value={config.dayTheme}
                onChange={(e) => updateConfig({ dayTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('nightTheme')}
                options={themeOptions}
                value={config.nightTheme}
                onChange={(e) => updateConfig({ nightTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('nightStart')}
                options={hourOptions}
                value={String(config.nightStartHour)}
                onChange={(e) => updateConfig({ nightStartHour: parseInt(e.target.value, 10) })}
              />
              <Select
                label={t('nightEnd')}
                options={hourOptions}
                value={String(config.nightEndHour)}
                onChange={(e) => updateConfig({ nightEndHour: parseInt(e.target.value, 10) })}
              />
            </div>
          )}

          {config.autoMode === 'system' && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Select
                label={t('lightFallback')}
                options={themeOptions}
                value={config.dayTheme}
                onChange={(e) => updateConfig({ dayTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('darkFallback')}
                options={themeOptions}
                value={config.nightTheme}
                onChange={(e) => updateConfig({ nightTheme: e.target.value as ThemeId })}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Theme Gallery — General */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
              <Sun className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('generalThemes')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('generalDesc')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {THEMES.filter(th => th.category === 'general').map(th => (
              <ThemePreviewCard
                key={th.id}
                themeId={th.id}
                isActive={theme === th.id}
                onClick={() => handleSelectTheme(th.id)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Theme Gallery — Accessibility */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
              <Eye className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('a11yThemes')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('a11yDesc')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {THEMES.filter(th => th.category === 'accessibility').map(th => (
              <ThemePreviewCard
                key={th.id}
                themeId={th.id}
                isActive={theme === th.id}
                onClick={() => handleSelectTheme(th.id)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reset */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => setResetOpen(true)}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('reset')}
        </Button>
      </div>

      {/* Reset confirmation Dialog */}
      <Dialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('resetConfirm.title')}
        description={t('resetConfirm.body')}
        size="sm"
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setResetOpen(false)}>
            {t('resetConfirm.cancel')}
          </Button>
          <Button variant="destructive" onClick={confirmReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('resetConfirm.confirm')}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
