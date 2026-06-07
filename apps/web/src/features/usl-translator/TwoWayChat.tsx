import { useMemo, useState } from 'react';
import { ArrowLeft, Send, Volume2, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSigns } from './useUslData';
import { useSpeechSynthesis } from './uslHooks';
import { insertSession, type SignRow } from './uslApi';

interface Props {
  onBack: () => void;
}

type Mode = 'hearing' | 'deaf';

interface ChatTurn {
  from: Mode;
  text: string;
  matched: boolean;
  time: string;
}

function normalize(word: string): string {
  return word.toLowerCase().replace(/[.,!?;:"'`]+$/g, '').trim();
}

export function TwoWayChat({ onBack }: Props) {
  const { t, i18n } = useTranslation('usl-translator');
  const { user } = useAuth();
  const { data: signs } = useSigns();
  const tts = useSpeechSynthesis();

  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('hearing');
  const [saving, setSaving] = useState(false);

  const signWords = useMemo(() => new Set(signs.map((s: SignRow) => normalize(s.word))), [signs]);

  const timeNow = () =>
    new Date().toLocaleTimeString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const send = () => {
    const text = input.trim();
    if (!text) return;
    // Deaf-mode turns are "signs": flag whether they map to the dictionary.
    const matched =
      mode === 'deaf'
        ? text.split(/\s+/).some((w) => signWords.has(normalize(w)))
        : false;
    setMessages((prev) => [...prev, { from: mode, text, matched, time: timeNow() }]);
    setInput('');
  };

  const speak = (text: string) => {
    if (tts.supported) tts.speak(text, i18n.language === 'ru' ? 'ru' : 'uz');
  };

  const saveConversation = async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (messages.length === 0) return;
    setSaving(true);
    const { error } = await insertSession({
      user_id: user.id,
      session_type: 'two-way',
      input_data: { turns: messages.length },
      output_data: { messages },
    });
    setSaving(false);
    if (error) {
      toast.error(t('common.saveFailed'), { description: error });
      return;
    }
    toast.success(t('chatScreen.saved'));
  };

  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">💬 {t('chatScreen.title')}</h1>
      <p className="usl-screen-sub">{t('chatScreen.subtitle')}</p>

      {/* Mode selector */}
      <div className="usl-filter-row" role="group" aria-label={t('chatScreen.title')}>
        <button
          type="button"
          className={`usl-btn ${mode === 'hearing' ? 'usl-btn-primary' : 'usl-btn-outline'} usl-flex-1`}
          onClick={() => setMode('hearing')}
          aria-pressed={mode === 'hearing'}
        >
          👂 {t('chatScreen.hearing')}
        </button>
        <button
          type="button"
          className={`usl-btn ${mode === 'deaf' ? 'usl-btn-primary' : 'usl-btn-outline'} usl-flex-1`}
          onClick={() => setMode('deaf')}
          aria-pressed={mode === 'deaf'}
        >
          🤟 {t('chatScreen.deaf')}
        </button>
      </div>
      {mode === 'deaf' && <p className="usl-hint-muted">{t('chatScreen.deafHint')}</p>}

      {/* Conversation */}
      <div className="usl-chat" role="log" aria-live="polite" aria-label={t('chatScreen.title')}>
        {messages.length === 0 ? (
          <p className="usl-empty-text usl-chat-empty">{t('chatScreen.empty')}</p>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`usl-chat-row ${m.from === mode ? 'is-self' : 'is-other'}`}>
              <div className={`usl-chat-bubble ${m.from === mode ? 'is-self' : 'is-other'}`}>
                {m.from === 'deaf' && <span className="usl-chat-sign" aria-hidden="true">🤟</span>}
                <span className="usl-chat-text">{m.text}</span>
                {m.from === 'deaf' && (
                  <span className={`usl-chat-tag ${m.matched ? 'is-ok' : 'is-miss'}`}>
                    {m.matched ? t('textScreen.matched') : t('textScreen.notFound')}
                  </span>
                )}
                <span className="usl-chat-time">{m.time}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="usl-chat-input-row">
        <label htmlFor="usl-chat-input" className="usl-sr-only">{t('chatScreen.inputPlaceholder')}</label>
        <input
          id="usl-chat-input"
          className="usl-chat-input"
          placeholder={t('chatScreen.inputPlaceholder')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        {mode === 'hearing' && (
          <button
            type="button"
            className="usl-btn usl-btn-outline usl-btn-icon"
            onClick={() => speak(input.trim() || (messages[messages.length - 1]?.text ?? ''))}
            disabled={!tts.supported}
            aria-label={t('chatScreen.speak')}
          >
            <Volume2 size={16} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="usl-btn usl-btn-primary usl-btn-icon"
          onClick={send}
          disabled={!input.trim()}
          aria-label={t('chatScreen.send')}
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Save */}
      <button
        type="button"
        className="usl-btn usl-btn-outline usl-w-full usl-mt"
        onClick={saveConversation}
        disabled={messages.length === 0 || saving}
        aria-busy={saving || undefined}
      >
        <Save size={14} aria-hidden="true" /> {t('chatScreen.saveSession')}
      </button>
    </div>
  );
}
