/**
 * useAccessibility — the single source of truth for all IMKON accessibility preferences.
 *
 * Architecture:
 *  1. On mount, reads from localStorage (instant, no flash)
 *  2. If user is authenticated, hydrates from Supabase `accessibility.user_preferences`
 *  3. On change, writes to localStorage + applies CSS data-* attributes on <html>
 *  4. On explicit save, persists to Supabase DB (upsert by user_id)
 *  5. Syncs across browser tabs via BroadcastChannel
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';

/* ── Type definition (matches DB columns) ── */
export interface AccessibilityPreferences {
  // Visual
  high_contrast_mode: 'off' | 'black_on_white' | 'white_on_black' | 'yellow_on_black';
  font_size_multiplier: number;
  reduce_motion: boolean;
  color_blind_mode: 'off' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  cursor_size: 'normal' | 'large' | 'extra_large';
  focus_indicator_style: string;
  // Auditory
  enable_audio_descriptions: boolean;
  tts_enabled: boolean;
  tts_speed: number;
  tts_voice: string;
  // Motor
  enable_voice_navigation: boolean;
  enable_dwell_clicking: boolean;
  dwell_time_ms: number;
  enable_switch_control: boolean;
  large_click_targets: boolean;
  preferred_input_method: 'keyboard' | 'voice' | 'sign_language' | 'switch' | 'eye_tracking';
  // Cognitive
  simple_language_mode: boolean;
  reading_guide: boolean;
  hide_distracting_elements: boolean;
  reading_level: 'simple' | 'standard' | 'advanced';
  // Sign Language
  enable_sign_language_overlay: boolean;
  sign_language: string;
}

const DEFAULTS: AccessibilityPreferences = {
  high_contrast_mode: 'off',
  font_size_multiplier: 1.0,
  reduce_motion: false,
  color_blind_mode: 'off',
  cursor_size: 'normal',
  focus_indicator_style: 'standard',
  enable_audio_descriptions: false,
  tts_enabled: false,
  tts_speed: 1.0,
  tts_voice: 'uz-female-1',
  enable_voice_navigation: false,
  enable_dwell_clicking: false,
  dwell_time_ms: 1000,
  enable_switch_control: false,
  large_click_targets: false,
  preferred_input_method: 'keyboard',
  simple_language_mode: false,
  reading_guide: false,
  hide_distracting_elements: false,
  reading_level: 'standard',
  enable_sign_language_overlay: false,
  sign_language: 'usl',
};

const STORAGE_KEY = 'imkon_accessibility_prefs';
const CHANNEL_NAME = 'imkon_a11y_sync';

/* ── Apply preferences to <html> element via data attributes + CSS vars ── */
function applyToDOM(prefs: AccessibilityPreferences) {
  const html = document.documentElement;

  // Font size
  html.style.fontSize = `${prefs.font_size_multiplier * 100}%`;

  // High contrast
  html.dataset.highContrast = prefs.high_contrast_mode;

  // Color blind mode
  html.dataset.colorBlindMode = prefs.color_blind_mode;

  // Reduce motion
  if (prefs.reduce_motion) {
    html.dataset.reduceMotion = 'true';
    html.style.setProperty('--a11y-transition-duration', '0s');
    html.style.setProperty('--a11y-animation-duration', '0s');
  } else {
    delete html.dataset.reduceMotion;
    html.style.removeProperty('--a11y-transition-duration');
    html.style.removeProperty('--a11y-animation-duration');
  }

  // Cursor size
  html.dataset.cursorSize = prefs.cursor_size;

  // Large click targets
  if (prefs.large_click_targets) {
    html.dataset.largeTargets = 'true';
  } else {
    delete html.dataset.largeTargets;
  }

  // Simple language
  if (prefs.simple_language_mode) {
    html.dataset.simpleLanguage = 'true';
  } else {
    delete html.dataset.simpleLanguage;
  }

  // Reading guide
  if (prefs.reading_guide) {
    html.dataset.readingGuide = 'true';
  } else {
    delete html.dataset.readingGuide;
  }

  // Hide distractions
  if (prefs.hide_distracting_elements) {
    html.dataset.hideDistractions = 'true';
  } else {
    delete html.dataset.hideDistractions;
  }

  // Focus indicator style
  html.dataset.focusStyle = prefs.focus_indicator_style;
}

/* ── Persist to localStorage ── */
function saveToStorage(prefs: AccessibilityPreferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // localStorage may be full or disabled — fail silently
  }
}

/* ── Read from localStorage ── */
function loadFromStorage(): AccessibilityPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULTS, ...JSON.parse(raw) };
    }
  } catch {
    // corrupted data — use defaults
  }
  return { ...DEFAULTS };
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function useAccessibility() {
  const { user } = useAuth();
  const { t } = useTranslation('accessibility');
  const [prefs, setPrefsState] = useState<AccessibilityPreferences>(loadFromStorage);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [isLoaded, setIsLoaded] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  // Guard so the non-blocking hydrate-failure toast fires at most once per mount,
  // even if the auth user id changes / effect re-runs.
  const hydrateWarnedRef = useRef(false);
  // Mirror of the latest prefs so reset/undo can snapshot synchronously without
  // depending on setState updater timing.
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  // Apply to DOM whenever prefs change
  useEffect(() => {
    applyToDOM(prefs);
    saveToStorage(prefs);
  }, [prefs]);

  // Load from Supabase when user is authenticated
  useEffect(() => {
    if (!user?.id) {
      setIsLoaded(true);
      return;
    }

    let cancelled = false;

    async function fetchFromDB() {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase.rpc as any)('get_my_accessibility_prefs');

        if (cancelled) return;

        // A genuine RPC failure (network / permission). data === null simply means
        // "no saved row yet" — that is NOT an error and must not warn the user.
        if (error) {
          throw error;
        }

        if (data && typeof data === 'object') {
          const d = data as Record<string, unknown>;
          const dbPrefs: AccessibilityPreferences = {
            high_contrast_mode: (d.high_contrast_mode as AccessibilityPreferences['high_contrast_mode']) ?? DEFAULTS.high_contrast_mode,
            font_size_multiplier: Number(d.font_size_multiplier) || DEFAULTS.font_size_multiplier,
            reduce_motion: (d.reduce_motion as boolean) ?? DEFAULTS.reduce_motion,
            color_blind_mode: (d.color_blind_mode as AccessibilityPreferences['color_blind_mode']) ?? DEFAULTS.color_blind_mode,
            cursor_size: (d.cursor_size as AccessibilityPreferences['cursor_size']) ?? DEFAULTS.cursor_size,
            focus_indicator_style: (d.focus_indicator_style as string) ?? DEFAULTS.focus_indicator_style,
            enable_audio_descriptions: (d.enable_audio_descriptions as boolean) ?? DEFAULTS.enable_audio_descriptions,
            tts_enabled: (d.tts_enabled as boolean) ?? DEFAULTS.tts_enabled,
            tts_speed: Number(d.tts_speed) || DEFAULTS.tts_speed,
            tts_voice: (d.tts_voice as string) ?? DEFAULTS.tts_voice,
            enable_voice_navigation: (d.enable_voice_navigation as boolean) ?? DEFAULTS.enable_voice_navigation,
            enable_dwell_clicking: (d.enable_dwell_clicking as boolean) ?? DEFAULTS.enable_dwell_clicking,
            dwell_time_ms: (d.dwell_time_ms as number) ?? DEFAULTS.dwell_time_ms,
            enable_switch_control: (d.enable_switch_control as boolean) ?? DEFAULTS.enable_switch_control,
            large_click_targets: (d.large_click_targets as boolean) ?? DEFAULTS.large_click_targets,
            preferred_input_method: (d.preferred_input_method as AccessibilityPreferences['preferred_input_method']) ?? DEFAULTS.preferred_input_method,
            simple_language_mode: (d.simple_language_mode as boolean) ?? DEFAULTS.simple_language_mode,
            reading_guide: (d.reading_guide as boolean) ?? DEFAULTS.reading_guide,
            hide_distracting_elements: (d.hide_distracting_elements as boolean) ?? DEFAULTS.hide_distracting_elements,
            reading_level: (d.reading_level as AccessibilityPreferences['reading_level']) ?? DEFAULTS.reading_level,
            enable_sign_language_overlay: (d.enable_sign_language_overlay as boolean) ?? DEFAULTS.enable_sign_language_overlay,
            sign_language: (d.sign_language as string) ?? DEFAULTS.sign_language,
          };
          setPrefsState(dbPrefs);
        }
      } catch (err) {
        if (cancelled) return;
        console.warn('Failed to load accessibility preferences from DB:', err);
        // Non-blocking: local/localStorage prefs are already applied and keep working.
        // Warn once so the user knows their saved (cross-device) prefs could not load.
        if (!hydrateWarnedRef.current) {
          hydrateWarnedRef.current = true;
          toast.warning(
            t('toast.hydrateFailed.title', { defaultValue: 'Saqlangan sozlamalarni yuklab boʻlmadi' }),
            {
              description: t('toast.hydrateFailed.description', {
                defaultValue: 'Joriy sozlamalar shu qurilmada ishlashda davom etadi.',
              }),
            },
          );
        }
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    fetchFromDB();
    return () => { cancelled = true; };
  }, [user?.id, t]);

  // Cross-tab sync via BroadcastChannel
  useEffect(() => {
    try {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;

      channel.onmessage = (event: MessageEvent) => {
        if (event.data?.type === 'a11y_update') {
          setPrefsState(event.data.prefs);
        }
      };

      return () => {
        channel.close();
        channelRef.current = null;
      };
    } catch {
      // BroadcastChannel not supported — ignore
    }
  }, []);

  // Update a single preference
  const updatePref = useCallback(<K extends keyof AccessibilityPreferences>(
    key: K,
    value: AccessibilityPreferences[K],
  ) => {
    setPrefsState((prev) => {
      const updated = { ...prev, [key]: value };
      // Broadcast to other tabs
      try {
        channelRef.current?.postMessage({ type: 'a11y_update', prefs: updated });
      } catch { /* ignore */ }
      return updated;
    });
  }, []);

  // Reset to defaults. Returns the snapshot of the prefs *before* the reset so the
  // caller can offer an Undo (restore) without losing the user's previous config.
  const resetToDefaults = useCallback((): AccessibilityPreferences => {
    const snapshot: AccessibilityPreferences = { ...prefsRef.current };
    setPrefsState({ ...DEFAULTS });
    try {
      channelRef.current?.postMessage({ type: 'a11y_update', prefs: DEFAULTS });
    } catch { /* ignore */ }
    return snapshot;
  }, []);

  // Restore a previously captured snapshot (used by the post-reset Undo action).
  const restorePrefs = useCallback((snapshot: AccessibilityPreferences) => {
    const restored = { ...DEFAULTS, ...snapshot };
    setPrefsState(restored);
    try {
      channelRef.current?.postMessage({ type: 'a11y_update', prefs: restored });
    } catch { /* ignore */ }
  }, []);

  // Save to Supabase DB
  const saveToDatabase = useCallback(async () => {
    if (!user?.id) {
      setSaveStatus('error');
      return;
    }

    setSaveStatus('saving');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.rpc as any)('save_my_accessibility_prefs', {
        prefs,
      });

      if (error) throw error;

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error('Failed to save accessibility preferences:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 5000);
    }
  }, [user?.id, prefs]);

  return {
    prefs,
    updatePref,
    resetToDefaults,
    restorePrefs,
    saveToDatabase,
    saveStatus,
    isLoaded,
  };
}
