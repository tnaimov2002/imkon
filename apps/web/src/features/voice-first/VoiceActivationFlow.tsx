/**
 * VoiceActivationFlow — First-time activation wizard
 *
 * 3 screens:
 * 1. Welcome — explains voice-first, sets expectations
 * 2. Permissions — microphone request
 * 3. Calibration — real STT test, voice/speed selection
 *
 * The calibration step performs an actual one-shot SpeechRecognition pass and
 * marks a phrase successful only when the spoken transcript matches the target
 * phrase with sufficient confidence. There is no faked success — if the
 * browser cannot recognize speech the step reports an honest failure state.
 */
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mic, Volume2, CheckCircle, ChevronRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  isSTTSupported,
  isTTSSupported,
  SpeechToTextEngine,
  TextToSpeechEngine,
  type VoicePersonality,
  type STTError,
} from '@imkon/voice-first';
import { useFocusTrap } from './useFocusTrap';
import './voice-first.css';

interface VoiceActivationFlowProps {
  initialPersonality?: VoicePersonality;
  initialSpeechRate?: number;
  speechLang: string;
  onComplete: (result: { personality: VoicePersonality; speechRate: number }) => void;
  onSkip: () => void;
}

type Step = 'welcome' | 'permissions' | 'calibration';
type TestState = 'idle' | 'listening' | 'success' | 'mismatch' | 'error';

const VOICE_IDS: VoicePersonality[] = ['malika', 'botir', 'gulnora', 'shavkat', 'neutral'];
const VOICE_EMOJI: Record<VoicePersonality, string> = {
  malika: '👩', botir: '👨', gulnora: '👩‍💼', shavkat: '👨‍💼', neutral: '🤖',
};

/** Test phrases (Uzbek wake-style commands the STT layer understands). */
const TEST_PHRASES = ['bosh sahifaga ot', 'tugmalarni sana', 'oqib ber'];

/** Normalize for fuzzy phrase comparison (strip punctuation/diacritics-ish). */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/['`’ʻ]/g, '')
    .replace(/[^a-zа-яёўқғҳ0-9\s]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Token-overlap ratio between spoken transcript and the target phrase. */
function phraseMatchRatio(spoken: string, target: string): number {
  const a = new Set(normalize(spoken).split(' ').filter(Boolean));
  const b = normalize(target).split(' ').filter(Boolean);
  if (b.length === 0) return 0;
  const hits = b.filter((tok) => a.has(tok)).length;
  return hits / b.length;
}

const MATCH_RATIO_THRESHOLD = 0.5;
const CONFIDENCE_THRESHOLD = 0.4;

export function VoiceActivationFlow({
  initialPersonality = 'malika',
  initialSpeechRate = 1.0,
  speechLang,
  onComplete,
  onSkip,
}: VoiceActivationFlowProps) {
  const { t } = useTranslation('voice');
  const dialogRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>('welcome');
  const [micPermission, setMicPermission] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [selectedVoice, setSelectedVoice] = useState<VoicePersonality>(initialPersonality);
  const [speechRate, setSpeechRate] = useState(initialSpeechRate);
  const [testPhraseIndex, setTestPhraseIndex] = useState(0);
  const [testResults, setTestResults] = useState<boolean[]>([]);
  const [testState, setTestState] = useState<TestState>('idle');
  const [heardText, setHeardText] = useState('');

  const sttSupported = isSTTSupported();
  const ttsSupported = isTTSSupported();

  useFocusTrap(dialogRef, true, onSkip);

  /* ── Request mic permission ── */
  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop()); // Release immediately
      setMicPermission('granted');
    } catch {
      setMicPermission('denied');
    }
  };

  /* ── Preview TTS voice ── */
  const previewVoice = (personality: VoicePersonality, rate: number) => {
    if (!ttsSupported) return;
    const tts = new TextToSpeechEngine({ personality, rate, language: speechLang });
    tts.speak(t('activation.preview_text')).then(() => tts.destroy());
  };

  /* ── Real calibration test via one-shot STT ── */
  const testCalibration = async () => {
    if (!sttSupported) {
      setTestState('error');
      return;
    }
    setTestState('listening');
    setHeardText('');
    const stt = new SpeechToTextEngine(speechLang);
    try {
      const result = await stt.recognizeOnce(8000);
      setHeardText(result.transcript);
      const target = TEST_PHRASES[testPhraseIndex] ?? '';
      const ratio = phraseMatchRatio(result.transcript, target);
      const passed = ratio >= MATCH_RATIO_THRESHOLD && result.confidence >= CONFIDENCE_THRESHOLD;

      if (passed) {
        setTestState('success');
        setTestResults((prev) => {
          const next = [...prev];
          next[testPhraseIndex] = true;
          return next;
        });
        if (testPhraseIndex < TEST_PHRASES.length - 1) {
          setTimeout(() => {
            setTestPhraseIndex((i) => i + 1);
            setTestState('idle');
            setHeardText('');
          }, 1200);
        }
      } else {
        setTestState('mismatch');
      }
    } catch (err) {
      const code = (err as STTError | undefined)?.code;
      setTestState(code === 'not_allowed' ? 'error' : 'mismatch');
    } finally {
      stt.destroy();
    }
  };

  const passedCount = testResults.filter(Boolean).length;
  const canComplete = passedCount > 0; // at least one phrase verified
  const testHint =
    testState === 'listening' ? t('activation.test_listening')
    : testState === 'success' ? t('activation.test_heard', { text: heardText })
    : testState === 'mismatch' ? t('activation.test_mismatch', { text: heardText })
    : testState === 'error' ? t('activation.test_error')
    : '';

  return (
    <div className="vf-activation-backdrop" role="presentation">
      <div
        ref={dialogRef}
        className="vf-activation"
        role="dialog"
        aria-modal="true"
        aria-label={t('enable')}
        tabIndex={-1}
      >
        {/* ── Step 1: Welcome ── */}
        {step === 'welcome' && (
          <div className="vf-activation__step">
            <div className="vf-activation__icon-wrap">
              <Mic className="vf-activation__icon" aria-hidden="true" />
            </div>
            <h2 className="vf-activation__title">🎤 {t('activation.title')}</h2>
            <p className="vf-activation__desc">{t('activation.description')}</p>

            <div className="vf-activation__features">
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji" aria-hidden="true">🗣️</span>
                <div>
                  <strong>{t('activation.feature_control')}</strong>
                  <p>{t('activation.feature_control_desc')}</p>
                </div>
              </div>
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji" aria-hidden="true">🔊</span>
                <div>
                  <strong>{t('activation.feature_listen')}</strong>
                  <p>{t('activation.feature_listen_desc')}</p>
                </div>
              </div>
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji" aria-hidden="true">📝</span>
                <div>
                  <strong>{t('activation.feature_forms')}</strong>
                  <p>{t('activation.feature_forms_desc')}</p>
                </div>
              </div>
            </div>

            <div className="vf-activation__actions">
              <button onClick={onSkip} className="vf-activation__btn--secondary">
                {t('activation.later')}
              </button>
              <button onClick={() => setStep('permissions')} className="vf-activation__btn--primary">
                {t('activation.start')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Permissions ── */}
        {step === 'permissions' && (
          <div className="vf-activation__step">
            <div className="vf-activation__icon-wrap vf-activation__icon-wrap--blue">
              <Mic className="vf-activation__icon" aria-hidden="true" />
            </div>
            <h2 className="vf-activation__title">🔒 {t('activation.permission_title')}</h2>
            <p className="vf-activation__desc">{t('activation.permission_desc')}</p>

            {!sttSupported && (
              <div className="vf-activation__warning" role="alert">
                ⚠️ {t('activation.browser_not_supported')}
              </div>
            )}

            {micPermission === 'pending' && sttSupported && (
              <button onClick={requestMicPermission} className="vf-activation__btn--primary vf-activation__btn--large">
                <Mic className="h-5 w-5" aria-hidden="true" />
                {t('activation.grant_permission')}
              </button>
            )}

            {micPermission === 'granted' && (
              <div className="vf-activation__success" role="status">
                <CheckCircle className="h-6 w-6 text-green-500" aria-hidden="true" />
                <span>{t('activation.permission_granted')}</span>
              </div>
            )}

            {micPermission === 'denied' && (
              <div className="vf-activation__warning" role="alert">
                ❌ {t('activation.permission_denied')}
              </div>
            )}

            <div className="vf-activation__privacy">
              <p>🔐 <strong>{t('activation.privacy_title')}</strong></p>
              <ul>
                <li>{t('activation.privacy_no_save')}</li>
                <li>{t('activation.privacy_local')}</li>
                <li>{t('activation.privacy_disable')}</li>
              </ul>
            </div>

            <div className="vf-activation__actions">
              <button onClick={() => setStep('welcome')} className="vf-activation__btn--secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('activation.back')}
              </button>
              <button
                onClick={() => setStep('calibration')}
                disabled={micPermission !== 'granted'}
                className="vf-activation__btn--primary"
              >
                {t('activation.next')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Calibration ── */}
        {step === 'calibration' && (
          <div className="vf-activation__step">
            <div className="vf-activation__icon-wrap vf-activation__icon-wrap--green">
              <Volume2 className="vf-activation__icon" aria-hidden="true" />
            </div>
            <h2 className="vf-activation__title">🎵 {t('activation.calibration_title')}</h2>

            {/* Voice personality selection */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title">{t('activation.voice_personality')}</h3>
              <div className="vf-activation__voices" role="radiogroup" aria-label={t('activation.voice_personality')}>
                {VOICE_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selectedVoice === id}
                    onClick={() => {
                      setSelectedVoice(id);
                      previewVoice(id, speechRate);
                    }}
                    className={cn(
                      'vf-activation__voice-card',
                      selectedVoice === id && 'vf-activation__voice-card--selected'
                    )}
                  >
                    <span className="vf-activation__voice-emoji" aria-hidden="true">{VOICE_EMOJI[id]}</span>
                    <strong>{t(`personalities.${id}`)}</strong>
                    <span className="vf-activation__voice-desc">{t(`personalities.${id}_desc`)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Speech rate */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title" id="vf-rate-label">
                {t('activation.speech_rate')}: {speechRate.toFixed(1)}x
              </h3>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="vf-activation__slider"
                aria-labelledby="vf-rate-label"
                aria-valuetext={`${speechRate.toFixed(1)}x`}
              />
              <div className="vf-activation__slider-labels">
                <span>{t('activation.slow')}</span>
                <span>{t('activation.fast')}</span>
              </div>
              <button
                onClick={() => previewVoice(selectedVoice, speechRate)}
                className="vf-activation__btn--outline"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                {t('activation.preview_button')}
              </button>
            </div>

            {/* Test phrases — real STT */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title">{t('activation.test_phrases')}</h3>
              <p className="vf-activation__section-desc">{t('activation.test_instruction')}</p>
              <div className="vf-activation__test-phrase">
                &quot;{TEST_PHRASES[testPhraseIndex]}&quot;
              </div>
              <div className="vf-activation__test-results" aria-hidden="true">
                {TEST_PHRASES.map((phrase, i) => (
                  <span
                    key={phrase}
                    className={cn(
                      'vf-activation__test-dot',
                      testResults[i] && 'vf-activation__test-dot--success',
                      i === testPhraseIndex && !testResults[i] && 'vf-activation__test-dot--active'
                    )}
                  />
                ))}
              </div>

              {/* Honest live feedback */}
              <div className="vf-activation__test-feedback" role="status" aria-live="polite">
                {testState === 'success' && (
                  <span className="vf-activation__test-feedback--ok">
                    <CheckCircle className="h-4 w-4" aria-hidden="true" /> {testHint}
                  </span>
                )}
                {(testState === 'mismatch' || testState === 'error') && (
                  <span className="vf-activation__test-feedback--warn">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" /> {testHint}
                  </span>
                )}
                {testState === 'listening' && (
                  <span className="vf-activation__test-feedback--listening">
                    <Loader2 className="h-4 w-4 vf-spin" aria-hidden="true" /> {testHint}
                  </span>
                )}
              </div>

              <button
                onClick={testCalibration}
                disabled={!sttSupported || testState === 'listening'}
                className="vf-activation__btn--outline"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                {testState === 'listening' ? t('activation.test_listening_short') : t('activation.test_button')}
              </button>
            </div>

            <div className="vf-activation__actions">
              <button onClick={() => setStep('permissions')} className="vf-activation__btn--secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('activation.back')}
              </button>
              <button
                onClick={() => onComplete({ personality: selectedVoice, speechRate })}
                disabled={!canComplete}
                className="vf-activation__btn--primary"
                title={!canComplete ? t('activation.complete_disabled_hint') : undefined}
              >
                <CheckCircle className="h-4 w-4" aria-hidden="true" /> {t('activation.complete')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
