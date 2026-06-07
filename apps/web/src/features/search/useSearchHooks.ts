/**
 * useSearchHooks.ts — Local hooks for SuperSearch.
 *   - useDebounce: debounce a fast-changing value (default 250ms).
 *   - useVoiceSearch: REAL Web Speech API (SpeechRecognition) integration with
 *     an honest `isSupported` flag. When the browser lacks the API the button is
 *     disabled and the UI shows an honest unsupported message — never a fake
 *     "listening" state.
 */
import { useState, useEffect, useRef, useCallback } from 'react';

/* ── useDebounce ── */

export function useDebounce<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay]);
  return debounced;
}

/* ── Web Speech API typing (not in all lib.dom versions) ── */

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Map IMKON UI language → BCP-47 speech locale. */
function speechLocale(lang: string): string {
  if (lang.startsWith('ru')) return 'ru-RU';
  if (lang === 'en') return 'en-US';
  // Uzbek (both Latin/Cyrillic) — uz-UZ is recognized by Chromium engines.
  return 'uz-UZ';
}

export interface VoiceSearchState {
  /** Whether the browser supports SpeechRecognition at all. */
  isSupported: boolean;
  /** Whether a recognition session is currently active. */
  isListening: boolean;
  /** Last error code from the engine, if any (honest surfaced state). */
  error: string | null;
  start: () => void;
  stop: () => void;
}

/**
 * Real voice search. `onTranscript` receives the recognized text (final result).
 * Honest: if unsupported, `isSupported` is false and start() is a no-op.
 */
export function useVoiceSearch(
  lang: string,
  onTranscript: (text: string) => void,
): VoiceSearchState {
  const ctorRef = useRef<SpeechRecognitionCtor | null>(null);
  if (ctorRef.current === null) ctorRef.current = getSpeechRecognitionCtor();
  const isSupported = ctorRef.current !== null;

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = ctorRef.current;
    if (!Ctor) return; // honest no-op when unsupported
    setError(null);
    try {
      const recognition = new Ctor();
      recognition.lang = speechLocale(lang);
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (e) => {
        const first = e.results[0];
        const text = first?.[0]?.transcript ?? '';
        if (text) onTranscriptRef.current(text.trim());
      };
      recognition.onerror = (e) => {
        setError(e.error || 'speech_error');
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'speech_error');
      setIsListening(false);
    }
  }, [lang]);

  // Clean up any active session on unmount.
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
    };
  }, []);

  return { isSupported, isListening, error, start, stop };
}
