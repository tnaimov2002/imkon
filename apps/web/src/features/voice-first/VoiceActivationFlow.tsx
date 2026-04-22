/**
 * VoiceActivationFlow — First-time activation wizard
 *
 * 3 screens:
 * 1. Welcome — explains voice-first, sets expectations
 * 2. Permissions — microphone request
 * 3. Calibration — test phrases, voice/speed selection
 */
import { useState } from 'react';
import { Mic, Volume2, CheckCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  isSTTSupported,
  isTTSSupported,
  TextToSpeechEngine,
  type VoicePersonality,
} from '@imkon/voice-first';
import './voice-first.css';

interface VoiceActivationFlowProps {
  onComplete: () => void;
  onSkip: () => void;
}

type Step = 'welcome' | 'permissions' | 'calibration';

const VOICES: Array<{ id: VoicePersonality; name: string; desc: string; emoji: string }> = [
  { id: 'malika', name: 'Malika', desc: 'Iliq, do\'stona ayol ovozi', emoji: '👩' },
  { id: 'botir', name: 'Botir', desc: 'Do\'stona erkak ovozi', emoji: '👨' },
  { id: 'gulnora', name: 'Gulnora', desc: 'Professional ayol ovozi', emoji: '👩‍💼' },
  { id: 'shavkat', name: 'Shavkat', desc: "Ishonchli erkak ovozi", emoji: '👨‍💼' },
  { id: 'neutral', name: 'Neytral', desc: 'Standart robot ovozi', emoji: '🤖' },
];

const TEST_PHRASES = [
  "Bosh sahifaga o't",
  "Tugmalarni sana",
  "O'qib ber",
];

export function VoiceActivationFlow({ onComplete, onSkip }: VoiceActivationFlowProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [micPermission, setMicPermission] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [selectedVoice, setSelectedVoice] = useState<VoicePersonality>('malika');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [testPhraseIndex, setTestPhraseIndex] = useState(0);
  const [testResults, setTestResults] = useState<boolean[]>([]);

  const sttSupported = isSTTSupported();
  const ttsSupported = isTTSSupported();

  /* ── Request mic permission ── */
  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop()); // Release immediately
      setMicPermission('granted');
    } catch {
      setMicPermission('denied');
    }
  };

  /* ── Preview TTS voice ── */
  const previewVoice = (personality: VoicePersonality, rate: number) => {
    if (!ttsSupported) return;
    const tts = new TextToSpeechEngine({ personality, rate });
    tts.speak("Salom! Men sizning ovozli yordamchingizman. IMKON platformasida sizga yordam beraman.").then(() => tts.destroy());
  };

  /* ── Test calibration phrase ── */
  const testCalibration = () => {
    // Simulate successful calibration (real STT tested in VoiceFirstProvider)
    setTestResults((prev) => [...prev, true]);
    if (testPhraseIndex < TEST_PHRASES.length - 1) {
      setTestPhraseIndex((i) => i + 1);
    }
  };

  return (
    <div className="vf-activation-backdrop">
      <div className="vf-activation" role="dialog" aria-modal="true" aria-label="Ovoz rejimini yoqish">
        {/* ── Step 1: Welcome ── */}
        {step === 'welcome' && (
          <div className="vf-activation__step">
            <div className="vf-activation__icon-wrap">
              <Mic className="vf-activation__icon" aria-hidden="true" />
            </div>
            <h2 className="vf-activation__title">
              🎤 Ovoz rejimiga xush kelibsiz!
            </h2>
            <p className="vf-activation__desc">
              Ovoz rejimi sizga platformani to'liq ovoz orqali boshqarish imkonini beradi.
              Qo'llaringizni ishlatmasdan navigatsiya qilish, formalarni to'ldirish
              va barcha matnlarni o'qib olish mumkin.
            </p>

            <div className="vf-activation__features">
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji">🗣️</span>
                <div>
                  <strong>Ovoz bilan boshqaring</strong>
                  <p>"Ta'limga bor", "Tugmalarni sana" kabi buyruqlar</p>
                </div>
              </div>
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji">🔊</span>
                <div>
                  <strong>Matnni eshiting</strong>
                  <p>Har qanday sahifa matnini ovozli o'qib beradi</p>
                </div>
              </div>
              <div className="vf-activation__feature">
                <span className="vf-activation__feature-emoji">📝</span>
                <div>
                  <strong>Formalarni to'ldiring</strong>
                  <p>Ovoz bilan ism, email va boshqa ma'lumotlarni kiriting</p>
                </div>
              </div>
            </div>

            <div className="vf-activation__actions">
              <button onClick={onSkip} className="vf-activation__btn--secondary">
                Keyinroq
              </button>
              <button onClick={() => setStep('permissions')} className="vf-activation__btn--primary">
                Boshlash <ChevronRight className="h-4 w-4" aria-hidden="true" />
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
            <h2 className="vf-activation__title">
              🔒 Mikrofon ruxsati
            </h2>
            <p className="vf-activation__desc">
              Ovoz buyruqlarini eshitish uchun mikrofon ruxsati kerak.
              Ovoz yozuvlari saqlanmaydi — faqat real vaqtda qayta ishlanadi.
            </p>

            {!sttSupported && (
              <div className="vf-activation__warning">
                ⚠️ Bu brauzer ovoz tanishni qo'llab-quvvatlamaydi.
                Chrome yoki Edge brauzeridan foydalaning.
              </div>
            )}

            {micPermission === 'pending' && sttSupported && (
              <button onClick={requestMicPermission} className="vf-activation__btn--primary vf-activation__btn--large">
                <Mic className="h-5 w-5" aria-hidden="true" />
                Ruxsat berish
              </button>
            )}

            {micPermission === 'granted' && (
              <div className="vf-activation__success">
                <CheckCircle className="h-6 w-6 text-green-500" aria-hidden="true" />
                <span>Mikrofon ruxsati berildi!</span>
              </div>
            )}

            {micPermission === 'denied' && (
              <div className="vf-activation__warning">
                ❌ Mikrofon ruxsati rad etildi. Brauzer sozlamalarida ruxsat bering.
              </div>
            )}

            <div className="vf-activation__privacy">
              <p>🔐 <strong>Maxfiylik:</strong></p>
              <ul>
                <li>Ovoz yozuvlari saqlanmaydi</li>
                <li>Faqat brauzerda qayta ishlanadi</li>
                <li>Xohlagan vaqtda o'chirishingiz mumkin</li>
              </ul>
            </div>

            <div className="vf-activation__actions">
              <button onClick={() => setStep('welcome')} className="vf-activation__btn--secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Orqaga
              </button>
              <button
                onClick={() => setStep('calibration')}
                disabled={micPermission !== 'granted'}
                className="vf-activation__btn--primary"
              >
                Davom etish <ChevronRight className="h-4 w-4" aria-hidden="true" />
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
            <h2 className="vf-activation__title">
              🎵 Ovoz sozlamalari
            </h2>

            {/* Voice personality selection */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title">Ovoz shaxsiyati</h3>
              <div className="vf-activation__voices">
                {VOICES.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => {
                      setSelectedVoice(voice.id);
                      previewVoice(voice.id, speechRate);
                    }}
                    className={cn(
                      'vf-activation__voice-card',
                      selectedVoice === voice.id && 'vf-activation__voice-card--selected'
                    )}
                  >
                    <span className="vf-activation__voice-emoji">{voice.emoji}</span>
                    <strong>{voice.name}</strong>
                    <span className="vf-activation__voice-desc">{voice.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Speech rate */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title">
                O'qish tezligi: {speechRate}x
              </h3>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="vf-activation__slider"
                aria-label="O'qish tezligi"
              />
              <div className="vf-activation__slider-labels">
                <span>Sekin</span>
                <span>Tez</span>
              </div>
              <button
                onClick={() => previewVoice(selectedVoice, speechRate)}
                className="vf-activation__btn--outline"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Tinglash
              </button>
            </div>

            {/* Test phrases */}
            <div className="vf-activation__section">
              <h3 className="vf-activation__section-title">Sinov iboralari</h3>
              <p className="vf-activation__section-desc">
                Quyidagi iborani aytib ko'ring:
              </p>
              <div className="vf-activation__test-phrase">
                &quot;{TEST_PHRASES[testPhraseIndex]}&quot;
              </div>
              <div className="vf-activation__test-results">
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
              <button onClick={testCalibration} className="vf-activation__btn--outline">
                <Mic className="h-4 w-4" aria-hidden="true" />
                Sinash
              </button>
            </div>

            <div className="vf-activation__actions">
              <button onClick={() => setStep('permissions')} className="vf-activation__btn--secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Orqaga
              </button>
              <button onClick={onComplete} className="vf-activation__btn--primary">
                <CheckCircle className="h-4 w-4" aria-hidden="true" /> Tayyor!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
