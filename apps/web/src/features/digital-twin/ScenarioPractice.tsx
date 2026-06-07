import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { TwinNotice } from './TwinStates';
import {
  fetchScenarios,
  requestDialogueTurn,
  createPracticeSession,
  localized,
  type ScenarioRow,
  type DialogueTurn,
  type Locale,
} from './twinApi';

interface Props {
  onBack: () => void;
}

const KNOWN_CATEGORIES = ['medical', 'work', 'legal', 'social'] as const;

export function ScenarioPractice({ onBack }: Props) {
  const { t, i18n } = useTranslation('digital-twin');
  const { user } = useAuth();
  const locale = i18n.language as Locale;

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [scenarios, setScenarios] = useState<ScenarioRow[]>([]);

  const [active, setActive] = useState<ScenarioRow | null>(null);
  const [transcript, setTranscript] = useState<DialogueTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchScenarios();
    if (res.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (res.error) toast.error(t('practiceScreen.loadError'));
    setScenarios(res.data);
    setLoading(false);
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const grouped = useMemo(() => {
    const map = new Map<string, ScenarioRow[]>();
    for (const s of scenarios) {
      const cat = (KNOWN_CATEGORIES as readonly string[]).includes(s.category ?? '') ? (s.category as string) : 'other';
      const arr = map.get(cat) ?? [];
      arr.push(s);
      map.set(cat, arr);
    }
    return Array.from(map.entries());
  }, [scenarios]);

  /** Build the role-play system prompt from the chosen scenario. */
  const buildPrompt = useCallback(
    (s: ScenarioRow): string => {
      const name = localized(s.name, locale);
      const desc = localized(s.description, locale);
      return `You are a role-play practice partner for a person with a disability who is rehearsing a real-life conversation. Scenario: "${name}". Context: ${desc}. Play the other party (e.g. doctor, recruiter, official, family member) realistically but kindly. Keep replies short (2-4 sentences). Respond in the user's language. Stay strictly in character; do not break the fourth wall.`;
    },
    [locale],
  );

  const startScenario = useCallback(
    async (s: ScenarioRow) => {
      if (!user) return;
      setActive(s);
      setTranscript([]);
      setDraft('');
      setAiUnavailable(false);
      setStartedAt(Date.now());
      setThinking(true);
      // First assistant turn opens the conversation.
      const res = await requestDialogueTurn(buildPrompt(s), []);
      setThinking(false);
      if (res.unavailable || !res.content) {
        setAiUnavailable(true);
        return;
      }
      setTranscript([{ role: 'assistant', content: res.content }]);
    },
    [user, buildPrompt],
  );

  const sendReply = useCallback(async () => {
    if (!active || !draft.trim() || thinking) return;
    const userTurn: DialogueTurn = { role: 'user', content: draft.trim() };
    const next = [...transcript, userTurn];
    setTranscript(next);
    setDraft('');
    setThinking(true);
    const res = await requestDialogueTurn(buildPrompt(active), next);
    setThinking(false);
    if (res.unavailable || !res.content) {
      setAiUnavailable(true);
      return;
    }
    setTranscript([...next, { role: 'assistant', content: res.content }]);
  }, [active, draft, thinking, transcript, buildPrompt]);

  const endSession = useCallback(async () => {
    if (!user || !active) return;
    // Only persist a session that actually contains a real exchange.
    if (transcript.length === 0) {
      setActive(null);
      return;
    }
    const minutes = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 60000)) : null;
    const res = await createPracticeSession(user.id, active.id, 'medium', transcript, minutes);
    if (res.backendMissing) {
      toast.error(t('backendMissing.title'));
    } else if (res.error) {
      toast.error(t('practiceScreen.saveError'));
    } else {
      toast.success(t('practiceScreen.sessionSaved'));
    }
    setActive(null);
    setTranscript([]);
    setStartedAt(null);
  }, [user, active, transcript, startedAt, t]);

  // List view
  if (!active) {
    return (
      <div>
        <button className="twin-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
        </button>
        <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('practiceScreen.title')}</h1>
        <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('practiceScreen.subtitle')}</p>

        {loading ? (
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : backendMissing ? (
          <TwinNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
        ) : scenarios.length === 0 ? (
          <TwinNotice icon="🎭" tone="neutral" title={t('practiceScreen.title')} body={t('practiceScreen.empty')} />
        ) : (
          grouped.map(([cat, items]) => (
            <div key={cat} className="twin-section">
              <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>{t(`practiceScreen.category.${cat}`)}</h2>
              {items.map((s) => (
                <button
                  key={s.id}
                  onClick={() => void startScenario(s)}
                  className="twin-card"
                  style={{ width: '100%', textAlign: 'left', padding: '0.85rem 1rem', marginBottom: '0.4rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{localized(s.name, locale)}</div>
                    <div style={{ fontSize: '0.74rem', color: '#4b5563' }}>{localized(s.description, locale)}</div>
                    {s.typical_duration_minutes != null && (
                      <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.15rem' }}>
                        {t('practiceScreen.duration')}: {s.typical_duration_minutes} {t('practiceScreen.minutes')}
                      </div>
                    )}
                  </div>
                  <span className="twin-badge twin-badge-teal">{t('practiceScreen.startPractice')}</span>
                </button>
              ))}
            </div>
          ))
        )}
      </div>
    );
  }

  // Practice session view
  return (
    <div>
      <button className="twin-back" onClick={() => void endSession()}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('practiceScreen.endSession')}
      </button>
      <h1 className="twin-section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{localized(active.name, locale)}</h1>

      <div ref={liveRef} aria-live="polite" style={{ marginBottom: '1rem' }}>
        {transcript.map((turn, i) => (
          <div
            key={i}
            style={{
              background: turn.role === 'assistant' ? '#f0fdfa' : '#f5f3ff',
              borderRadius: 12,
              padding: '0.85rem',
              marginBottom: '0.5rem',
            }}
          >
            <div style={{ fontSize: '0.74rem', fontWeight: 600, marginBottom: '0.25rem', color: turn.role === 'assistant' ? '#0f766e' : '#6d28d9' }}>
              {turn.role === 'assistant' ? t('practiceScreen.ai') : t('practiceScreen.you')}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#111827', lineHeight: 1.5 }}>{turn.content}</div>
          </div>
        ))}
        {thinking && (
          <div style={{ fontSize: '0.8rem', color: '#6b7280', fontStyle: 'italic', padding: '0.5rem' }}>{t('practiceScreen.thinking')}</div>
        )}
      </div>

      {aiUnavailable ? (
        <TwinNotice icon="🤖" tone="error" title={t('practiceScreen.ai')} body={t('practiceScreen.aiUnavailable')}>
          <button className="twin-btn twin-btn-outline" onClick={() => void startScenario(active)} style={{ marginTop: '1rem' }}>
            {t('practiceScreen.restart')}
          </button>
        </TwinNotice>
      ) : (
        <div>
          <label htmlFor="twin-reply" className="twin-sr-only">{t('practiceScreen.yourTurn')}</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <textarea
              id="twin-reply"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('practiceScreen.yourTurn')}
              rows={2}
              disabled={thinking}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendReply();
                }
              }}
              style={{ flex: 1, padding: '0.6rem 0.75rem', borderRadius: 12, border: '1.5px solid #d1d5db', fontSize: '0.85rem', resize: 'vertical' }}
            />
            <button
              className="twin-btn twin-btn-primary"
              onClick={() => void sendReply()}
              disabled={thinking || !draft.trim()}
              aria-label={t('practiceScreen.send')}
              style={{ alignSelf: 'stretch' }}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
