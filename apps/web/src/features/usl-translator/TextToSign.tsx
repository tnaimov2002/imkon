import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Type, Volume2, Mic, MicOff, Check, X, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Dialog } from '@/components/ui';
import { useSigns } from './useUslData';
import { useSpeechSynthesis, useSpeechRecognition } from './uslHooks';
import { insertContribution, insertSession, SIGN_CATEGORIES, type SignRow } from './uslApi';

interface Props {
  onBack: () => void;
}

interface Token {
  word: string;
  match: SignRow | null;
}

function normalize(word: string): string {
  return word.toLowerCase().replace(/[.,!?;:"'`]+$/g, '').trim();
}

export function TextToSign({ onBack }: Props) {
  const { t, i18n } = useTranslation('usl-translator');
  const { user } = useAuth();
  const { data: signs } = useSigns();
  const tts = useSpeechSynthesis();
  const recognition = useSpeechRecognition(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ');

  const [inputText, setInputText] = useState('');
  const [tokens, setTokens] = useState<Token[] | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestWord, setSuggestWord] = useState('');
  const [suggestDesc, setSuggestDesc] = useState('');
  const [suggestCategory, setSuggestCategory] = useState<string>(SIGN_CATEGORIES[0]);
  const [submitting, setSubmitting] = useState(false);

  // Pull recognized speech into the input box.
  useEffect(() => {
    if (recognition.transcript) setInputText(recognition.transcript);
  }, [recognition.transcript]);

  const signByWord = useMemo(() => {
    const map = new Map<string, SignRow>();
    for (const s of signs) map.set(normalize(s.word), s);
    return map;
  }, [signs]);

  const translate = async () => {
    const text = inputText.trim();
    if (!text) return;
    const words = text.split(/\s+/);
    const next: Token[] = words.map((w) => ({
      word: w,
      match: signByWord.get(normalize(w)) ?? null,
    }));
    setTokens(next);

    // Persist a real session row (honest: which words matched).
    if (user?.id) {
      await insertSession({
        user_id: user.id,
        session_type: 'text-to-sign',
        input_data: { text },
        output_data: {
          matched: next.filter((tk) => tk.match).map((tk) => tk.word),
          unmatched: next.filter((tk) => !tk.match).map((tk) => tk.word),
        },
      });
    }
  };

  const toggleVoice = () => {
    if (!recognition.supported) {
      toast.error(t('textScreen.voiceUnsupported'));
      return;
    }
    if (recognition.status === 'listening') {
      recognition.stop();
    } else {
      recognition.reset();
      recognition.start();
    }
  };

  const speak = (word: string) => {
    if (tts.supported) tts.speak(word, i18n.language === 'ru' ? 'ru' : 'uz');
  };

  const openSuggest = (word: string) => {
    setSuggestWord(word);
    setSuggestDesc('');
    setSuggestCategory(SIGN_CATEGORIES[0]);
    setSuggestOpen(true);
  };

  const submitSuggestion = async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setSubmitting(true);
    const { error } = await insertContribution({
      contributor_id: user.id,
      word: suggestWord,
      category: suggestCategory,
      ...(suggestDesc.trim() ? { description: suggestDesc.trim() } : {}),
    });
    setSubmitting(false);
    if (error) {
      toast.error(t('common.saveFailed'), { description: error });
      return;
    }
    toast.success(t('textScreen.suggestionSent'));
    setSuggestOpen(false);
  };

  const examples = [
    t('textScreen.examples.greeting'),
    t('textScreen.examples.help'),
    t('textScreen.examples.yesNo'),
    t('textScreen.examples.sorry'),
    t('textScreen.examples.doctor'),
  ];

  const listening = recognition.status === 'listening';

  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">✍️ {t('textScreen.title')}</h1>
      <p className="usl-screen-sub">{t('textScreen.subtitle')}</p>

      <div className="usl-translate-panel">
        {/* Input */}
        <div className="usl-translate-box">
          <label htmlFor="usl-text-input" className="usl-box-label">📝 {t('textScreen.inputLabel')}</label>
          <textarea
            id="usl-text-input"
            className="usl-textarea"
            placeholder={t('textScreen.inputPlaceholder')}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <div className="usl-box-actions">
            <button
              type="button"
              className={`usl-btn usl-btn-outline usl-btn-sm usl-w-full ${listening ? 'is-listening' : ''}`}
              onClick={toggleVoice}
              aria-pressed={listening}
            >
              {listening ? <MicOff size={12} aria-hidden="true" /> : <Mic size={12} aria-hidden="true" />}
              {listening ? t('textScreen.listening') : t('textScreen.voiceInput')}
            </button>
          </div>
          {recognition.status === 'denied' && (
            <p className="usl-hint-muted">{t('textScreen.voiceDenied')}</p>
          )}
          {!recognition.supported && (
            <p className="usl-hint-muted">{t('textScreen.voiceUnsupported')}</p>
          )}
        </div>

        <div className="usl-translate-arrow" aria-hidden="true">⇄</div>

        {/* Output */}
        <div className="usl-translate-box usl-translate-out">
          <div className="usl-box-label usl-box-label-out">🤟 {t('textScreen.outputLabel')}</div>
          <div className="usl-translate-result" role="status" aria-live="polite">
            {tokens && tokens.length > 0 ? (
              <div className="usl-token-grid">
                {tokens.map((tk, i) => (
                  <div key={`${tk.word}-${i}`} className={`usl-token ${tk.match ? 'is-matched' : 'is-missing'}`}>
                    <div className="usl-token-glyph" aria-hidden="true">
                      {tk.match ? '🤟' : '∅'}
                    </div>
                    <div className="usl-token-word">{tk.word}</div>
                    {tk.match ? (
                      <span className="usl-token-state usl-token-ok">
                        <Check size={10} aria-hidden="true" /> {t('textScreen.matched')}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="usl-token-state usl-token-miss"
                        onClick={() => openSuggest(tk.word)}
                      >
                        <X size={10} aria-hidden="true" /> {t('textScreen.notFound')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="usl-empty-text">{t('textScreen.outputEmpty')}</p>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="usl-btn usl-btn-primary usl-w-full"
        onClick={translate}
        disabled={!inputText.trim()}
      >
        <Type size={14} aria-hidden="true" /> {t('textScreen.translate')}
      </button>

      {/* Examples */}
      <div className="usl-section usl-mt">
        <h2 className="usl-h3">💡 {t('textScreen.examplesTitle')}</h2>
        <div className="usl-chip-row">
          {examples.map((ex) => (
            <button key={ex} type="button" className="usl-example-chip" onClick={() => setInputText(ex)}>
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Speak whole input */}
      {inputText.trim() && (
        <button
          type="button"
          className="usl-btn usl-btn-outline usl-w-full usl-mt"
          onClick={() => speak(inputText.trim())}
          disabled={!tts.supported}
        >
          <Volume2 size={14} aria-hidden="true" /> {t('liveScreen.speak')}
        </button>
      )}

      {/* Contribution dialog */}
      <Dialog
        isOpen={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        title={t('textScreen.suggestTitle')}
        description={t('textScreen.suggestHint')}
        size="md"
      >
        <div className="usl-form">
          <label className="usl-field">
            <span className="usl-field-label">{t('textScreen.suggestWord')}</span>
            <input
              className="usl-input"
              value={suggestWord}
              onChange={(e) => setSuggestWord(e.target.value)}
              maxLength={80}
            />
          </label>
          <label className="usl-field">
            <span className="usl-field-label">{t('textScreen.suggestCategory')}</span>
            <select
              className="usl-input"
              value={suggestCategory}
              onChange={(e) => setSuggestCategory(e.target.value)}
            >
              {SIGN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{t(`categories.${cat}`)}</option>
              ))}
            </select>
          </label>
          <label className="usl-field">
            <span className="usl-field-label">{t('textScreen.suggestDescription')}</span>
            <textarea
              className="usl-input usl-textarea-sm"
              value={suggestDesc}
              onChange={(e) => setSuggestDesc(e.target.value)}
              maxLength={500}
            />
          </label>
          <button
            type="button"
            className="usl-btn usl-btn-primary usl-w-full"
            onClick={submitSuggestion}
            disabled={!suggestWord.trim() || submitting}
            aria-busy={submitting || undefined}
          >
            <Send size={14} aria-hidden="true" /> {t('textScreen.submitSuggestion')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
