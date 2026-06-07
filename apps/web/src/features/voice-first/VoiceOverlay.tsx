/**
 * VoiceOverlay — Floating bottom bar when voice mode is active
 *
 * Shows:
 * - Mic status (listening/paused) with waveform
 * - Current interim transcript
 * - Last executed command
 * - Quick action buttons
 */
import { Mic, MicOff, HelpCircle, X, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VoiceFirstState } from '@imkon/voice-first';
import './voice-first.css';

interface VoiceOverlayProps {
  state: VoiceFirstState;
  onToggleListening: () => void;
  onShowHelp: () => void;
  onStop: () => void;
}

export function VoiceOverlay({ state, onToggleListening, onShowHelp, onStop }: VoiceOverlayProps) {
  const { isListening, currentTranscript, lastCommand, ttsStatus, error } = state;

  return (
    <div
      className="vf-overlay"
      role="status"
      aria-live="polite"
      aria-label="Ovoz boshqarish paneli"
    >
      {/* Error banner */}
      {error && (
        <div className="vf-overlay__error">
          <span>{error}</span>
        </div>
      )}

      <div className="vf-overlay__bar">
        {/* Mic button */}
        <button
          onClick={onToggleListening}
          className={cn('vf-overlay__mic', isListening && 'vf-overlay__mic--active')}
          aria-label={isListening ? "Tinglashni to'xtatish" : 'Tinglashni boshlash'}
        >
          {isListening ? (
            <>
              <Mic className="vf-overlay__icon" aria-hidden="true" />
              <span className="vf-overlay__pulse" />
            </>
          ) : (
            <MicOff className="vf-overlay__icon" aria-hidden="true" />
          )}
        </button>

        {/* Transcript / Status */}
        <div className="vf-overlay__content">
          {currentTranscript ? (
            <div className="vf-overlay__transcript" aria-live="assertive">
              <span className="vf-overlay__transcript-label">Eshitilmoqda:</span>
              <span className="vf-overlay__transcript-text">{currentTranscript}</span>
            </div>
          ) : lastCommand ? (
            <div className="vf-overlay__last-command">
              <span className="vf-overlay__command-label">Oxirgi buyruq:</span>
              <span className="vf-overlay__command-text">{lastCommand}</span>
            </div>
          ) : (
            <div className="vf-overlay__hint">
              {isListening
                ? "Gapiring... yoki \"Yordam\" deng"
                : "Mikrofon o'chirilgan. Bosib yoqing."}
            </div>
          )}

          {/* Waveform animation when listening */}
          {isListening && (
            <div className="vf-waveform" aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="vf-waveform__bar"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {/* TTS status */}
        {ttsStatus === 'speaking' && (
          <div className="vf-overlay__tts" aria-label="Ovozli o'qish davom etmoqda">
            <Volume2 className="vf-overlay__icon vf-overlay__icon--tts" aria-hidden="true" />
          </div>
        )}
        {ttsStatus === 'paused' && (
          <div className="vf-overlay__tts" aria-label="Ovozli o'qish to'xtatilgan">
            <VolumeX className="vf-overlay__icon" aria-hidden="true" />
          </div>
        )}

        {/* Actions */}
        <div className="vf-overlay__actions">
          <button
            onClick={onShowHelp}
            className="vf-overlay__btn"
            aria-label="Yordam"
            title="Yordam (buyruqlar ro'yxati)"
          >
            <HelpCircle className="vf-overlay__icon" aria-hidden="true" />
          </button>
          <button
            onClick={onStop}
            className="vf-overlay__btn vf-overlay__btn--close"
            aria-label="Ovoz rejimini o'chirish"
            title="Ovoz rejimini o'chirish"
          >
            <X className="vf-overlay__icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Keyboard shortcut reminder */}
      <div className="vf-overlay__shortcut" aria-hidden="true">
        Alt+V — yoqish/o'chirish
      </div>
    </div>
  );
}
