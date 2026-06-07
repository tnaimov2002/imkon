/**
 * VoiceOverlay — Floating bottom bar when voice mode is active
 *
 * Shows:
 * - Mic status (listening/paused) with waveform
 * - Current interim transcript
 * - Last executed command
 * - Quick action buttons
 *
 * a11y: the container is a plain wrapper (NOT a live region) so the whole bar
 * isn't re-announced on every state change. A single polite live region
 * carries the transcript / last-command status, and the error banner is
 * role="alert" (assertive) so mic-permission failures are announced at once.
 */
import { Mic, MicOff, HelpCircle, X, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import type { VoiceFirstState } from '@imkon/voice-first';
import { useReducedMotion } from './useReducedMotion';
import './voice-first.css';

interface VoiceOverlayProps {
  state: VoiceFirstState;
  onToggleListening: () => void;
  onShowHelp: () => void;
  onStop: () => void;
}

export function VoiceOverlay({ state, onToggleListening, onShowHelp, onStop }: VoiceOverlayProps) {
  const { isListening, currentTranscript, lastCommand, ttsStatus, error } = state;
  const { t } = useTranslation('voice');
  const reducedMotion = useReducedMotion();

  return (
    <div className="vf-overlay" aria-label={t('overlay.panel_label')}>
      {/* Error banner — assertive so permission errors are announced immediately */}
      {error && (
        <div className="vf-overlay__error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="vf-overlay__bar">
        {/* Mic button */}
        <button
          onClick={onToggleListening}
          className={cn('vf-overlay__mic', isListening && 'vf-overlay__mic--active')}
          aria-label={isListening ? t('overlay.stop_listening') : t('overlay.start_listening')}
          aria-pressed={isListening}
        >
          {isListening ? (
            <>
              <Mic className="vf-overlay__icon" aria-hidden="true" />
              {!reducedMotion && <span className="vf-overlay__pulse" aria-hidden="true" />}
            </>
          ) : (
            <MicOff className="vf-overlay__icon" aria-hidden="true" />
          )}
        </button>

        {/* Transcript / Status — single targeted live region */}
        <div className="vf-overlay__content">
          <div className="vf-overlay__status" role="status" aria-live="polite">
            {currentTranscript ? (
              <div className="vf-overlay__transcript">
                <span className="vf-overlay__transcript-label">{t('overlay.hearing')}</span>
                <span className="vf-overlay__transcript-text">{currentTranscript}</span>
              </div>
            ) : lastCommand ? (
              <div className="vf-overlay__last-command">
                <span className="vf-overlay__command-label">{t('overlay.last_command')}</span>
                <span className="vf-overlay__command-text">{lastCommand}</span>
              </div>
            ) : (
              <div className="vf-overlay__hint">
                {isListening ? t('overlay.speak_hint') : t('not_listening')}
              </div>
            )}
          </div>

          {/* Waveform animation when listening (suppressed for reduced motion) */}
          {isListening && (
            <div className={cn('vf-waveform', reducedMotion && 'vf-waveform--static')} aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="vf-waveform__bar"
                  style={reducedMotion ? undefined : { animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {/* TTS status */}
        {ttsStatus === 'speaking' && (
          <div className="vf-overlay__tts" aria-hidden="true">
            <Volume2 className="vf-overlay__icon vf-overlay__icon--tts" aria-hidden="true" />
          </div>
        )}
        {ttsStatus === 'paused' && (
          <div className="vf-overlay__tts" aria-hidden="true">
            <VolumeX className="vf-overlay__icon" aria-hidden="true" />
          </div>
        )}

        {/* Actions */}
        <div className="vf-overlay__actions">
          <button
            onClick={onShowHelp}
            className="vf-overlay__btn"
            aria-label={t('overlay.help')}
            title={t('overlay.help')}
          >
            <HelpCircle className="vf-overlay__icon" aria-hidden="true" />
          </button>
          <button
            onClick={onStop}
            className="vf-overlay__btn vf-overlay__btn--close"
            aria-label={t('overlay.close')}
            title={t('overlay.close')}
          >
            <X className="vf-overlay__icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Keyboard shortcut reminder */}
      <div className="vf-overlay__shortcut" aria-hidden="true">
        {t('shortcut')}
      </div>
    </div>
  );
}
