/**
 * TextToSpeech — Multi-tier TTS engine
 *
 * Tier 1: Browser native SpeechSynthesis (always available)
 * Tier 2: Coqui TTS (self-hosted, future)
 * Tier 3: ElevenLabs (premium, future)
 *
 * Features:
 * - Voice personality mapping
 * - Speech rate/pitch/volume control
 * - Queue management (sequential, interruptible)
 * - Uzbek voice selection with fallback chain
 */
import type { TTSOptions, TTSStatus, VoicePersonality } from './types';

/** Default TTS options */
const DEFAULT_OPTIONS: TTSOptions = {
  rate: 1.0,
  pitch: 1.0,
  volume: 1.0,
  personality: 'malika',
  tier: 'browser',
  language: 'uz-UZ',
  interrupt: false,
};

/** Voice personality → pitch/rate adjustments for browser TTS */
const PERSONALITY_CONFIG: Record<VoicePersonality, { pitchOffset: number; rateOffset: number; preferFemale: boolean }> = {
  malika: { pitchOffset: 0.1, rateOffset: -0.05, preferFemale: true },
  botir: { pitchOffset: -0.15, rateOffset: 0, preferFemale: false },
  gulnora: { pitchOffset: 0.05, rateOffset: 0.05, preferFemale: true },
  shavkat: { pitchOffset: -0.1, rateOffset: -0.1, preferFemale: false },
  neutral: { pitchOffset: 0, rateOffset: 0, preferFemale: true },
};

/** Check if browser TTS is supported */
export function isTTSSupported(): boolean {
  return 'speechSynthesis' in window;
}

export class TextToSpeechEngine {
  private status: TTSStatus = 'idle';
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private queue: Array<{ text: string; options: TTSOptions; resolve: () => void }> = [];
  private isProcessing = false;
  private statusListeners: Array<(status: TTSStatus) => void> = [];
  private selectedVoice: SpeechSynthesisVoice | null = null;
  private defaultOptions: TTSOptions = { ...DEFAULT_OPTIONS };

  constructor(options?: Partial<TTSOptions>) {
    if (options) {
      this.defaultOptions = { ...DEFAULT_OPTIONS, ...options };
    }
    // Pre-select voice when voices load
    if (isTTSSupported()) {
      speechSynthesis.onvoiceschanged = () => this.selectVoice();
      this.selectVoice();
    }
  }

  /** Current engine status */
  get currentStatus(): TTSStatus {
    return this.status;
  }

  /** Listen for status changes */
  onStatusChange(listener: (status: TTSStatus) => void): () => void {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter((l) => l !== listener);
    };
  }

  /** Update default options */
  setDefaults(options: Partial<TTSOptions>): void {
    this.defaultOptions = { ...this.defaultOptions, ...options };
    if (options.personality || options.language) {
      this.selectVoice();
    }
  }

  /** Speak text with optional options override */
  speak(text: string, options?: Partial<TTSOptions>): Promise<void> {
    if (!isTTSSupported()) {
      return Promise.resolve();
    }

    const opts: TTSOptions = { ...this.defaultOptions, ...options };

    if (opts.interrupt) {
      this.stop();
    }

    return new Promise<void>((resolve) => {
      this.queue.push({ text, options: opts, resolve });
      this.processQueue();
    });
  }

  /** Stop all speech immediately */
  stop(): void {
    speechSynthesis.cancel();
    this.currentUtterance = null;
    this.queue = [];
    this.isProcessing = false;
    this.setStatus('idle');
  }

  /** Pause current speech */
  pause(): void {
    if (this.status === 'speaking') {
      speechSynthesis.pause();
      this.setStatus('paused');
    }
  }

  /** Resume paused speech */
  resume(): void {
    if (this.status === 'paused') {
      speechSynthesis.resume();
      this.setStatus('speaking');
    }
  }

  /** Get available voice names */
  getAvailableVoices(): string[] {
    if (!isTTSSupported()) return [];
    return speechSynthesis.getVoices().map((v) => `${v.name} (${v.lang})`);
  }

  /** Destroy engine */
  destroy(): void {
    this.stop();
    this.statusListeners = [];
  }

  /* ── Private Methods ── */

  private processQueue(): void {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    const item = this.queue.shift();
    if (!item) {
      this.isProcessing = false;
      return;
    }

    const { text, options, resolve } = item;
    const utterance = new SpeechSynthesisUtterance(text);

    // Apply voice
    const voice = this.selectedVoice || this.findBestVoice(options);
    if (voice) utterance.voice = voice;

    // Apply personality adjustments
    const personalityCfg = PERSONALITY_CONFIG[options.personality];
    utterance.rate = Math.max(0.5, Math.min(2.0, options.rate + personalityCfg.rateOffset));
    utterance.pitch = Math.max(0.5, Math.min(2.0, options.pitch + personalityCfg.pitchOffset));
    utterance.volume = options.volume;
    utterance.lang = options.language;

    utterance.onstart = () => {
      this.setStatus('speaking');
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      this.isProcessing = false;
      resolve();
      if (this.queue.length > 0) {
        this.processQueue();
      } else {
        this.setStatus('idle');
      }
    };

    utterance.onerror = () => {
      this.currentUtterance = null;
      this.isProcessing = false;
      resolve();
      if (this.queue.length > 0) {
        this.processQueue();
      } else {
        this.setStatus('idle');
      }
    };

    this.currentUtterance = utterance;
    speechSynthesis.speak(utterance);
  }

  private selectVoice(): void {
    this.selectedVoice = this.findBestVoice(this.defaultOptions);
  }

  private findBestVoice(options: TTSOptions): SpeechSynthesisVoice | null {
    if (!isTTSSupported()) return null;

    const voices = speechSynthesis.getVoices();
    if (voices.length === 0) return null;

    const personalityCfg = PERSONALITY_CONFIG[options.personality];
    const langPrefix = options.language.split('-')[0]; // 'uz' from 'uz-UZ'

    // Priority: exact language match → language prefix → Russian → English → any
    const fallbackChain = [options.language, langPrefix, 'ru', 'en'];

    for (const lang of fallbackChain) {
      if (!lang) continue;
      const matches = voices.filter((v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase())
      );
      if (matches.length > 0) {
        // Prefer gender match if possible (heuristic: female voices often have "female" in name)
        if (personalityCfg.preferFemale) {
          const female = matches.find((v) =>
            v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('woman') ||
            v.name.toLowerCase().includes('zira') ||
            v.name.toLowerCase().includes('anna')
          );
          if (female) return female;
        } else {
          const male = matches.find((v) =>
            v.name.toLowerCase().includes('male') ||
            v.name.toLowerCase().includes('man') ||
            v.name.toLowerCase().includes('david') ||
            v.name.toLowerCase().includes('mark')
          );
          if (male) return male;
        }
        return matches[0] ?? null;
      }
    }

    return voices[0] ?? null;
  }

  private setStatus(status: TTSStatus): void {
    if (this.status !== status) {
      this.status = status;
      for (const listener of this.statusListeners) {
        listener(status);
      }
    }
  }
}
