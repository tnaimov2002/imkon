import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Monitor, ChevronDown } from 'lucide-react';
import { useTheme, THEMES, type ThemeId, type AutoMode } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { theme, config, setTheme, setAutoMode } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const currentMeta = THEMES.find(t => t.id === theme);
  const icon = theme === 'dark' || theme === 'low-blue' ? Moon : theme === 'light' ? Sun : Monitor;
  const Icon = icon;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors min-h-[44px]"
        aria-label={t('themes.switchTheme', 'Mavzu almashtirish')}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline text-xs">{currentMeta?.emoji}</span>
        <ChevronDown className={cn('h-3 w-3 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-64 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 py-1 overflow-hidden"
          role="listbox"
          aria-label={t('themes.chooseTheme', 'Mavzu tanlash')}
          style={{ background: 'var(--theme-surface, white)', borderColor: 'var(--theme-border, #e5e7eb)' }}
        >
          {/* Auto modes */}
          <div className="px-3 pt-2 pb-1">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              {t('themes.autoMode', 'Avtomatik')}
            </div>
            <div className="flex gap-1">
              {([['off', '🚫', t('themes.manual', 'Qo\'lda')], ['system', '💻', t('themes.system', 'Tizim')], ['time', '⏰', t('themes.timeBased', 'Vaqt')]] as [AutoMode, string, string][]).map(([mode, emoji, lbl]) => (
                <button
                  key={mode}
                  onClick={() => { setAutoMode(mode); if (mode === 'off') setOpen(false); }}
                  className={cn(
                    'flex-1 text-center py-1.5 rounded-lg text-xs font-medium transition-colors',
                    config.autoMode === mode
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                  )}
                  style={config.autoMode === mode ? { background: 'var(--theme-primary-light, #e6f0ff)', color: 'var(--theme-primary, #0050b3)' } : {}}
                  aria-selected={config.autoMode === mode}
                >
                  {emoji} {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 my-1" style={{ borderColor: 'var(--theme-border, #f3f4f6)' }} />

          {/* General themes */}
          <div className="px-3 pt-1 pb-0.5">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              {t('themes.general', 'Umumiy')}
            </div>
          </div>
          {THEMES.filter(t => t.category === 'general').map(th => (
            <button
              key={th.id}
              onClick={() => { setTheme(th.id); setOpen(false); }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 text-left text-sm transition-colors',
                theme === th.id ? 'font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800',
              )}
              style={theme === th.id ? { background: 'var(--theme-primary-light, #e6f0ff)' } : {}}
              role="option"
              aria-selected={theme === th.id}
            >
              <span className="text-base">{th.emoji}</span>
              <div className="flex-1">
                <div style={{ color: 'var(--theme-text, #111827)' }}>{t(th.nameKey, th.id)}</div>
                <div className="text-[10px] text-gray-400">{th.description}</div>
              </div>
              {theme === th.id && <span className="text-green-500">✓</span>}
            </button>
          ))}

          <div className="border-t border-gray-100 dark:border-gray-800 my-1" style={{ borderColor: 'var(--theme-border, #f3f4f6)' }} />

          {/* Accessibility themes */}
          <div className="px-3 pt-1 pb-0.5">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              ♿ {t('themes.accessibility', 'Maxsus ehtiyojlar')}
            </div>
          </div>
          {THEMES.filter(t => t.category === 'accessibility').map(th => (
            <button
              key={th.id}
              onClick={() => { setTheme(th.id); setOpen(false); }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 text-left text-sm transition-colors',
                theme === th.id ? 'font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800',
              )}
              style={theme === th.id ? { background: 'var(--theme-primary-light, #e6f0ff)' } : {}}
              role="option"
              aria-selected={theme === th.id}
            >
              <span className="text-base">{th.emoji}</span>
              <div className="flex-1">
                <div style={{ color: 'var(--theme-text, #111827)' }}>{t(th.nameKey, th.id)}</div>
                <div className="text-[10px] text-gray-400">{th.description}</div>
              </div>
              {theme === th.id && <span className="text-green-500">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
