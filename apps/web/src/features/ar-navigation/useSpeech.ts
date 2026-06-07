/**
 * useSpeech — thin React wrapper around the Web Speech Synthesis API.
 *
 * Used by the audio-navigation flow to actually speak turn-by-turn steps.
 * Honest about support: `supported` is false when the API is missing so the UI
 * can fall back to a text-only experience instead of pretending to speak.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechRate = 'slow' | 'normal' | 'fast';

const RATE_MAP: Record<SpeechRate, number> = {
  slow: 0.75,
  normal: 1.0,
  fast: 1.35,
};

/** Map app language codes to BCP-47 speech locales. */
function speechLang(lang: string): string {
  if (lang.startsWith('ru')) return 'ru-RU';
  if (lang.startsWith('en')) return 'en-US';
  // uz / uz-cyrl: Uzbek TTS voices are rare; uz-UZ requested, browser falls back.
  return 'uz-UZ';
}

export interface UseSpeechResult {
  supported: boolean;
  speaking: boolean;
  speak: (text: string, rate: SpeechRate, lang: string) => void;
  cancel: () => void;
}

export function useSpeech(): UseSpeechResult {
  const [supported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
  );
  const [speaking, setSpeaking] = useState(false);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, rate: SpeechRate, lang: string) => {
      if (!supported || !text) return;
      // Interrupt any in-flight utterance so steps don't overlap.
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = RATE_MAP[rate];
      utter.lang = speechLang(lang);
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);
      utterRef.current = utter;
      setSpeaking(true);
      window.speechSynthesis.speak(utter);
    },
    [supported],
  );

  // Stop any speech if the component using the hook unmounts.
  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return { supported, speaking, speak, cancel };
}

/** Trigger a short vibration where supported (no-op otherwise). */
export function vibrate(pattern: number | number[]): boolean {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

export function isVibrationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
}
