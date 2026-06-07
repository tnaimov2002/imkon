/**
 * useTheme — IMKON platform-wide theming system.
 *
 * Architecture:
 *  1. On mount, reads from localStorage (instant, no flash of wrong theme)
 *  2. Respects `prefers-color-scheme` for auto-detection
 *  3. Applies `data-theme` attribute to <html>
 *  4. BroadcastChannel cross-tab sync
 *  5. Optional time-based auto-switching (day/night)
 *
 * Separate from useAccessibility — themes are a visual preference,
 * accessibility is functional. High contrast overrides always win.
 */
import { useState, useEffect, useCallback, useRef } from 'react';

export type ThemeId =
  | 'light'
  | 'dark'
  | 'high-contrast'
  | 'sepia'
  | 'low-blue'
  | 'dyslexia'
  | 'calm'
  | 'focus';

export type AutoMode = 'off' | 'system' | 'time';

export interface ThemeConfig {
  activeTheme: ThemeId;
  autoMode: AutoMode;
  dayTheme: ThemeId;
  nightTheme: ThemeId;
  nightStartHour: number;
  nightEndHour: number;
}

export interface ThemeMeta {
  id: ThemeId;
  nameKey: string;
  emoji: string;
  description: string;
  category: 'general' | 'accessibility';
}

export const THEMES: ThemeMeta[] = [
  { id: 'light', nameKey: 'themes.light', emoji: '☀️', description: 'Default bright theme', category: 'general' },
  { id: 'dark', nameKey: 'themes.dark', emoji: '🌙', description: 'OLED-optimized dark mode', category: 'general' },
  { id: 'sepia', nameKey: 'themes.sepia', emoji: '📜', description: 'Warm reading mode', category: 'general' },
  { id: 'low-blue', nameKey: 'themes.lowBlue', emoji: '🌅', description: 'Evening eye-care mode', category: 'general' },
  { id: 'high-contrast', nameKey: 'themes.highContrast', emoji: '🔲', description: 'Maximum contrast for low vision', category: 'accessibility' },
  { id: 'dyslexia', nameKey: 'themes.dyslexia', emoji: '📖', description: 'Optimized for dyslexia', category: 'accessibility' },
  { id: 'calm', nameKey: 'themes.calm', emoji: '🧘', description: 'Reduced stimulation', category: 'accessibility' },
  { id: 'focus', nameKey: 'themes.focus', emoji: '🎯', description: 'Clear hierarchy, reduced distractions', category: 'accessibility' },
];

const STORAGE_KEY = 'imkon_theme_config';
const CHANNEL_NAME = 'imkon_theme_sync';

const DEFAULTS: ThemeConfig = {
  activeTheme: 'light',
  autoMode: 'off',
  dayTheme: 'light',
  nightTheme: 'dark',
  nightStartHour: 20,
  nightEndHour: 7,
};

function loadConfig(): ThemeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch { /* corrupt data */ }
  return { ...DEFAULTS };
}

function saveConfig(config: ThemeConfig) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch { /* full */ }
}

function applyTheme(themeId: ThemeId) {
  const html = document.documentElement;
  html.setAttribute('data-theme', themeId);

  // Set meta theme-color for mobile browsers
  let metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (!metaThemeColor) {
    metaThemeColor = document.createElement('meta');
    metaThemeColor.setAttribute('name', 'theme-color');
    document.head.appendChild(metaThemeColor);
  }

  const metaColors: Record<ThemeId, string> = {
    light: '#ffffff',
    dark: '#0a0a0a',
    'high-contrast': '#000000',
    sepia: '#f5e6d3',
    'low-blue': '#1a1410',
    dyslexia: '#faf8f0',
    calm: '#f0f4f3',
    focus: '#fafafa',
  };
  metaThemeColor.setAttribute('content', metaColors[themeId] ?? '#ffffff');
}

function resolveTheme(config: ThemeConfig): ThemeId {
  if (config.autoMode === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? config.nightTheme : config.dayTheme;
  }
  if (config.autoMode === 'time') {
    const hour = new Date().getHours();
    const isNight = config.nightStartHour > config.nightEndHour
      ? (hour >= config.nightStartHour || hour < config.nightEndHour)
      : (hour >= config.nightStartHour && hour < config.nightEndHour);
    return isNight ? config.nightTheme : config.dayTheme;
  }
  return config.activeTheme;
}

export function useTheme() {
  const [config, setConfigState] = useState<ThemeConfig>(loadConfig);
  const [resolvedTheme, setResolvedTheme] = useState<ThemeId>(() => resolveTheme(loadConfig()));
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Apply theme whenever resolved theme changes
  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  // Resolve and apply whenever config changes
  useEffect(() => {
    const resolved = resolveTheme(config);
    setResolvedTheme(resolved);
    saveConfig(config);
  }, [config]);

  // System preference listener
  useEffect(() => {
    if (config.autoMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setResolvedTheme(resolveTheme(config));
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [config]);

  // Time-based check every minute
  useEffect(() => {
    if (config.autoMode !== 'time') return;
    const interval = setInterval(() => {
      setResolvedTheme(resolveTheme(config));
    }, 60_000);
    return () => clearInterval(interval);
  }, [config]);

  // Cross-tab sync
  useEffect(() => {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (e: MessageEvent) => {
        if (e.data?.type === 'theme_update') {
          setConfigState(e.data.config);
        }
      };
      return () => { ch.close(); channelRef.current = null; };
    } catch { /* unsupported */ }
  }, []);

  const setTheme = useCallback((themeId: ThemeId) => {
    setConfigState(prev => {
      const next = { ...prev, activeTheme: themeId, autoMode: 'off' as AutoMode };
      try { channelRef.current?.postMessage({ type: 'theme_update', config: next }); } catch { /* */ }
      return next;
    });
  }, []);

  const setAutoMode = useCallback((mode: AutoMode) => {
    setConfigState(prev => {
      const next = { ...prev, autoMode: mode };
      try { channelRef.current?.postMessage({ type: 'theme_update', config: next }); } catch { /* */ }
      return next;
    });
  }, []);

  const updateConfig = useCallback((partial: Partial<ThemeConfig>) => {
    setConfigState(prev => {
      const next = { ...prev, ...partial };
      try { channelRef.current?.postMessage({ type: 'theme_update', config: next }); } catch { /* */ }
      return next;
    });
  }, []);

  return {
    theme: resolvedTheme,
    config,
    setTheme,
    setAutoMode,
    updateConfig,
    themes: THEMES,
  };
}
