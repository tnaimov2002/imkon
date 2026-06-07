import { useTranslation } from 'react-i18next';
import {
  Palette, Sun, Moon, Eye, Monitor, Clock, ChevronRight,
  RotateCcw, Check, Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useTheme, THEMES, type ThemeId } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import './theme-settings.css';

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

function ThemePreviewCard({ themeId, isActive, onClick }: { themeId: ThemeId; isActive: boolean; onClick: () => void }) {
  const { t } = useTranslation();
  const meta = THEMES.find(th => th.id === themeId)!;
  const preview = THEME_PREVIEWS[themeId];

  return (
    <button
      onClick={onClick}
      className={cn(
        'theme-preview-card',
        isActive && 'theme-preview-card--active'
      )}
      aria-label={`${t(meta.nameKey, meta.id)} theme`}
      aria-pressed={isActive}
    >
      {/* Mini preview */}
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

      {/* Label */}
      <div className="theme-preview-card__info">
        <span className="theme-preview-card__emoji">{meta.emoji}</span>
        <span className="theme-preview-card__name">{t(meta.nameKey, meta.id)}</span>
        {isActive && <Check className="h-4 w-4 text-green-500" aria-hidden="true" />}
      </div>
    </button>
  );
}

export function ThemeSettingsPage() {
  const { t } = useTranslation();
  const { theme, config, setTheme, setAutoMode, updateConfig } = useTheme();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Palette className="h-7 w-7 text-purple-500" aria-hidden="true" />
          {t('themes.settings', 'Mavzu sozlamalari')}
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          {t('themes.settingsDesc', 'Platformaning koʻrinishini oʻzingizga moslang')}
        </p>
      </div>

      {/* Live Preview Notice */}
      <div className="rounded-xl p-4 flex items-center gap-3" style={{ background: 'var(--theme-primary-light)', border: '1px solid var(--theme-border)' }}>
        <Sparkles className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
        <p className="text-sm" style={{ color: 'var(--theme-text)' }}>
          {t('themes.livePreview', 'Mavzu tanlashda natija darhol koʻrinadi')}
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
                {t('themes.autoSwitching', 'Avtomatik almashtirish')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('themes.autoSwitchingDesc', 'Tizim yoki vaqtga qarab mavzuni avtomatik oʻzgartiring')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([
              { mode: 'off' as const, icon: Palette, label: t('themes.manual', 'Qoʻlda'), desc: t('themes.manualDesc', 'Oʻzingiz tanlang') },
              { mode: 'system' as const, icon: Monitor, label: t('themes.system', 'Tizim'), desc: t('themes.systemDesc', 'OS sozlamalariga mos') },
              { mode: 'time' as const, icon: Clock, label: t('themes.timeBased', 'Vaqtga qarab'), desc: t('themes.timeDesc', 'Kunduz/tun avtomatik') },
            ]).map(({ mode, icon: ModeIcon, label, desc }) => (
              <button
                key={mode}
                onClick={() => setAutoMode(mode)}
                className={cn(
                  'p-4 rounded-xl text-left transition-all border',
                  config.autoMode === mode ? 'ring-2 ring-blue-400' : ''
                )}
                style={{
                  background: config.autoMode === mode ? 'var(--theme-primary-light)' : 'var(--theme-surface)',
                  borderColor: config.autoMode === mode ? 'var(--theme-primary)' : 'var(--theme-border)',
                }}
              >
                <ModeIcon className="h-5 w-5 mb-2" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{label}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{desc}</div>
              </button>
            ))}
          </div>

          {config.autoMode === 'time' && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Select
                label={t('themes.dayTheme', 'Kunduzgi mavzu')}
                options={THEMES.map(th => ({ value: th.id, label: `${th.emoji} ${t(th.nameKey, th.id)}` }))}
                value={config.dayTheme}
                onChange={(e) => updateConfig({ dayTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('themes.nightTheme', 'Tungi mavzu')}
                options={THEMES.map(th => ({ value: th.id, label: `${th.emoji} ${t(th.nameKey, th.id)}` }))}
                value={config.nightTheme}
                onChange={(e) => updateConfig({ nightTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('themes.nightStart', 'Tun boshlanishi')}
                options={Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: `${String(i).padStart(2, '0')}:00` }))}
                value={String(config.nightStartHour)}
                onChange={(e) => updateConfig({ nightStartHour: parseInt(e.target.value) })}
              />
              <Select
                label={t('themes.nightEnd', 'Tun tugashi')}
                options={Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: `${String(i).padStart(2, '0')}:00` }))}
                value={String(config.nightEndHour)}
                onChange={(e) => updateConfig({ nightEndHour: parseInt(e.target.value) })}
              />
            </div>
          )}

          {config.autoMode === 'system' && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Select
                label={t('themes.lightFallback', 'Yorug\' rejim uchun')}
                options={THEMES.map(th => ({ value: th.id, label: `${th.emoji} ${t(th.nameKey, th.id)}` }))}
                value={config.dayTheme}
                onChange={(e) => updateConfig({ dayTheme: e.target.value as ThemeId })}
              />
              <Select
                label={t('themes.darkFallback', 'Qorongʻu rejim uchun')}
                options={THEMES.map(th => ({ value: th.id, label: `${th.emoji} ${t(th.nameKey, th.id)}` }))}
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
                {t('themes.generalThemes', 'Umumiy mavzular')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('themes.generalDesc', 'Har kunlik foydalanish uchun optimallashtrilgan')}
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
                onClick={() => setTheme(th.id)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Theme Gallery — Accessibility */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50" style={{ background: 'var(--theme-primary-light)' }}>
              <Eye className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('themes.a11yThemes', 'Maxsus ehtiyoj mavzulari')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('themes.a11yDesc', 'Disleksiya, autizm, ADHD va past ko\'rish uchun optimallashtirilgan')}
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
                onClick={() => setTheme(th.id)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reset */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => { setTheme('light'); setAutoMode('off'); }}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('themes.reset', 'Standartga qaytarish')}
        </Button>
      </div>
    </div>
  );
}
