/**
 * SpeechToText — Wraps the Web Speech API (SpeechRecognition)
 *
 * Features:
 * - Continuous recognition with interim results
 * - Uzbek (uz-UZ) primary, Russian (ru-RU) fallback
 * - Auto-restart on recoverable errors
 * - Browser capability detection
 * - Microphone permission handling
 */
import type { STTResult, STTStatus, STTError, STTEvents } from './types';

/** Check if the browser supports SpeechRecognition */
export function isSTTSupported(): boolean {
  return !!(
    (window as WindowWithSpeech).SpeechRecognition ||
    (window as WindowWithSpeech).webkitSpeechRecognition
  );
}

/** Browser-specific SpeechRecognition type */
interface WindowWithSpeech extends Window {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  SpeechRecognition?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  webkitSpeechRecognition?: any;
}

/** Maximum consecutive errors before giving up */
const MAX_CONSECUTIVE_ERRORS = 3;
/** Delay before auto-restarting after error (ms) */
const RESTART_DELAY_MS = 500;

export class SpeechToTextEngine {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private recognition: any = null;
  private status: STTStatus = 'idle';
  private events: Partial<STTEvents> = {};
  private language = 'uz-UZ';
  private consecutiveErrors = 0;
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  private intentionalStop = false;

  constructor(language?: string) {
    if (language) this.language = language;
  }

  /** Whether the engine supports STT */
  get isSupported(): boolean {
    return isSTTSupported();
  }

  /** Current engine status */
  get currentStatus(): STTStatus {
    return this.status;
  }

  /** Register event handlers */
  on<K extends keyof STTEvents>(event: K, handler: STTEvents[K]): void {
    this.events[event] = handler;
  }

  /** Set recognition language */
  setLanguage(lang: string): void {
    this.language = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  }

  /** Start listening */
  start(): void {
    if (!this.isSupported) {
      this.setStatus('not_supported');
      this.emitError({ code: 'not_supported', message: 'Speech recognition is not supported in this browser' });
      return;
    }

    this.intentionalStop = false;
    this.consecutiveErrors = 0;
    this.initRecognition();
    this.startRecognition();
  }

  /** Stop listening */
  stop(): void {
    this.intentionalStop = true;
    this.clearRestartTimer();
    if (this.recognition) {
      try { this.recognition.stop(); } catch { /* already stopped */ }
    }
    this.setStatus('idle');
  }

  /**
   * One-shot recognition for calibration/testing.
   *
   * Spins up a dedicated, single-result recognizer (independent of the
   * continuous engine) and resolves with the best final transcript and its
   * confidence. Used by the activation wizard to actually verify that the
   * microphone + STT pipeline works, instead of faking success.
   *
   * Rejects with an STTError on permission/capture/unsupported failures or
   * when no speech is detected within `timeoutMs`.
   */
  recognizeOnce(timeoutMs = 8000): Promise<STTResult> {
    return new Promise<STTResult>((resolve, reject) => {
      if (!this.isSupported) {
        reject({ code: 'not_supported', message: 'Speech recognition is not supported in this browser' } as STTError);
        return;
      }

      const SpeechRec =
        (window as WindowWithSpeech).SpeechRecognition ||
        (window as WindowWithSpeech).webkitSpeechRecognition;
      if (!SpeechRec) {
        reject({ code: 'not_supported', message: 'Speech recognition is not supported in this browser' } as STTError);
        return;
      }

      let settled = false;
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.lang = this.language;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { rec.stop(); } catch { /* ignore */ }
        reject({ code: 'no_speech', message: 'No speech detected' } as STTError);
      }, timeoutMs);

      const cleanup = () => {
        clearTimeout(timer);
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
      };

      rec.onresult = (event: { results: { length: number; [index: number]: { isFinal: boolean; [index: number]: { transcript: string; confidence?: number } | undefined } | undefined } }) => {
        if (settled) return;
        const result = event.results[0];
        const alt = result?.[0];
        const transcript = alt?.transcript?.trim() ?? '';
        if (!transcript) return;
        settled = true;
        cleanup();
        resolve({
          transcript,
          confidence: alt?.confidence ?? 0.8,
          isFinal: true,
          language: this.language,
        });
      };

      rec.onerror = (event: { error: string }) => {
        if (settled) return;
        settled = true;
        cleanup();
        const errorMap: Record<string, STTError['code']> = {
          'not-allowed': 'not_allowed',
          'no-speech': 'no_speech',
          'audio-capture': 'audio_capture',
          'network': 'network',
          'aborted': 'aborted',
        };
        reject({ code: errorMap[event.error] ?? 'network', message: event.error } as STTError);
      };

      rec.onend = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject({ code: 'no_speech', message: 'No speech detected' } as STTError);
      };

      try {
        rec.start();
      } catch {
        if (settled) return;
        settled = true;
        cleanup();
        reject({ code: 'audio_capture', message: 'Failed to start recognition' } as STTError);
      }
    });
  }

  /** Destroy the engine */
  destroy(): void {
    this.stop();
    this.recognition = null;
    this.events = {};
  }

  /* ── Private methods ── */

  private initRecognition(): void {
    if (this.recognition) return;

    const SpeechRec =
      (window as WindowWithSpeech).SpeechRecognition ||
      (window as WindowWithSpeech).webkitSpeechRecognition;

    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.lang = this.language;

    rec.onresult = (event: { resultIndex: number; results: { length: number; [index: number]: { isFinal: boolean; [index: number]: { transcript: string; confidence?: number } | undefined } | undefined } }) => {
      this.consecutiveErrors = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result || !result[0]) continue;

        const alt = result[0];
        const transcript = alt.transcript.trim();
        if (!transcript) continue;

        if (result.isFinal) {
          const sttResult: STTResult = {
            transcript,
            confidence: alt.confidence ?? 0.8,
            isFinal: true,
            language: this.language,
          };
          this.events.onResult?.(sttResult);
        } else {
          this.events.onInterim?.(transcript);
        }
      }
    };

    rec.onerror = (event: { error: string }) => {
      const errorMap: Record<string, STTError['code']> = {
        'not-allowed': 'not_allowed',
        'no-speech': 'no_speech',
        'audio-capture': 'audio_capture',
        'network': 'network',
        'aborted': 'aborted',
      };

      const code = errorMap[event.error] ?? 'network';
      const error: STTError = { code, message: event.error };

      // Recoverable errors — auto-restart
      if (!this.intentionalStop && (code === 'no_speech' || code === 'network' || code === 'aborted')) {
        this.consecutiveErrors++;
        if (this.consecutiveErrors < MAX_CONSECUTIVE_ERRORS) {
          this.scheduleRestart();
          return;
        }
      }

      this.emitError(error);
      if (code === 'not_allowed') {
        this.setStatus('error');
      }
    };

    rec.onend = () => {
      // Auto-restart if not intentionally stopped
      if (!this.intentionalStop && this.status === 'listening') {
        this.scheduleRestart();
      }
    };

    this.recognition = rec;
  }

  private startRecognition(): void {
    if (!this.recognition) return;
    try {
      this.recognition.start();
      this.setStatus('listening');
    } catch (err) {
      // Already started — ignore
      if (err instanceof DOMException && err.name === 'InvalidStateError') {
        this.setStatus('listening');
      } else {
        this.setStatus('error');
        this.emitError({ code: 'audio_capture', message: 'Failed to start recognition' });
      }
    }
  }

  private scheduleRestart(): void {
    this.clearRestartTimer();
    this.restartTimer = setTimeout(() => {
      if (!this.intentionalStop) {
        this.startRecognition();
      }
    }, RESTART_DELAY_MS);
  }

  private clearRestartTimer(): void {
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
  }

  private setStatus(status: STTStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.events.onStatusChange?.(status);
    }
  }

  private emitError(error: STTError): void {
    this.events.onError?.(error);
  }
}
