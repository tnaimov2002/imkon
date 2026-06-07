/**
 * USL Translator browser-capability hooks.
 *
 * Real Web APIs only — every hook exposes an honest support/permission state so
 * the UI never claims a capability the browser does not provide:
 *  - useCamera           : navigator.mediaDevices.getUserMedia + permission flow
 *  - useSpeechSynthesis  : SpeechSynthesis TTS (uz → ru → default voice)
 *  - useSpeechRecognition: Web Speech API recognition (Chromium/WebKit only)
 */

import { useCallback, useEffect, useRef, useState } from 'react';

/* ── Camera ───────────────────────────────────────────── */

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported' | 'error';

export interface CameraState {
  status: CameraStatus;
  stream: MediaStream | null;
  errorMessage: string | null;
  start: () => Promise<void>;
  stop: () => void;
}

const CAMERA_CONSTRAINTS = {
  video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
  audio: false,
} as const;

export function useCamera(): CameraState {
  const supported =
    typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const [status, setStatus] = useState<CameraStatus>(supported ? 'idle' : 'unsupported');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setStream(null);
    setStatus((prev) => (prev === 'unsupported' ? prev : 'idle'));
  }, []);

  const start = useCallback(async () => {
    if (!supported) {
      setStatus('unsupported');
      return;
    }
    setStatus('requesting');
    setErrorMessage(null);
    try {
      const media = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
      streamRef.current = media;
      setStream(media);
      setStatus('active');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setStatus('denied');
      } else {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Camera error');
      }
    }
  }, [supported]);

  // Clean up the stream on unmount so the camera light turns off.
  useEffect(() => () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  return { status, stream, errorMessage, start, stop };
}

/* ── Text-to-speech (SpeechSynthesis) ─────────────────── */

export type TtsStatus = 'idle' | 'speaking' | 'unsupported';

export interface TtsState {
  status: TtsStatus;
  supported: boolean;
  speak: (text: string, lang?: string) => void;
  cancel: () => void;
}

/** Pick the best available voice for a BCP-47 lang prefix (e.g. 'uz', 'ru'). */
function pickVoice(voices: SpeechSynthesisVoice[], prefixes: string[]): SpeechSynthesisVoice | null {
  for (const prefix of prefixes) {
    const match = voices.find((v) => v.lang?.toLowerCase().startsWith(prefix));
    if (match) return match;
  }
  return null;
}

export function useSpeechSynthesis(): TtsState {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState<TtsStatus>(supported ? 'idle' : 'unsupported');
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = useCallback(
    (text: string, lang?: string) => {
      if (!supported || !text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Uzbek TTS voices are rare; fall back to Russian, then any default.
      const voice = pickVoice(voicesRef.current, lang ? [lang.toLowerCase()] : ['uz', 'ru']);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = lang ?? 'ru-RU';
      }
      utterance.onend = () => setStatus('idle');
      utterance.onerror = () => setStatus('idle');
      setStatus('speaking');
      window.speechSynthesis.speak(utterance);
    },
    [supported],
  );

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setStatus('idle');
  }, [supported]);

  return { status, supported, speak, cancel };
}

/* ── Speech recognition (Web Speech API) ──────────────── */

export type RecognitionStatus = 'idle' | 'listening' | 'denied' | 'unsupported' | 'error';

export interface RecognitionState {
  status: RecognitionStatus;
  supported: boolean;
  transcript: string;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useSpeechRecognition(lang = 'uz-UZ'): RecognitionState {
  const ctorRef = useRef<SpeechRecognitionCtor | null>(getRecognitionCtor());
  const supported = ctorRef.current !== null;
  const [status, setStatus] = useState<RecognitionStatus>(supported ? 'idle' : 'unsupported');
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    setTranscript('');
  }, []);

  const start = useCallback(() => {
    const Ctor = ctorRef.current;
    if (!Ctor) {
      setStatus('unsupported');
      return;
    }
    try {
      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let text = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const alt = event.results[i]?.[0];
          if (alt) text += alt.transcript;
        }
        setTranscript(text);
      };
      recognition.onerror = (event) => {
        setStatus(event.error === 'not-allowed' ? 'denied' : 'error');
      };
      recognition.onend = () => {
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      };
      recognitionRef.current = recognition;
      setStatus('listening');
      recognition.start();
    } catch {
      setStatus('error');
    }
  }, [lang]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
  }, []);

  return { status, supported, transcript, start, stop, reset };
}
