/**
 * MedicalHistoryIntake — AI-powered conversational medical history collector
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All AI prompts, system messages,
 * and medical question flows must be reviewed by medical legal counsel.
 *
 * This uses a structured topic-driven flow to gather medical history.
 * All questions can be skipped. Progress is shown as a sidebar tracker.
 * Data is stored as a draft medical_history record via RPC.
 */
import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bot, User, Send, ShieldAlert, ChevronRight,
  SkipForward, Save, Loader2, CheckCircle,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  topic?: string;
  timestamp: Date;
}

const MEDICAL_TOPICS: { key: string; emoji: string; answered: boolean }[] = [
  { key: 'diagnosis', emoji: '🏥', answered: false },
  { key: 'onset', emoji: '📅', answered: false },
  { key: 'treatments', emoji: '💊', answered: false },
  { key: 'surgeries', emoji: '🔪', answered: false },
  { key: 'medications', emoji: '💉', answered: false },
  { key: 'daily_life', emoji: '🏠', answered: false },
  { key: 'mobility', emoji: '🦽', answered: false },
  { key: 'pain', emoji: '📊', answered: false },
  { key: 'goals', emoji: '🎯', answered: false },
  { key: 'support', emoji: '👥', answered: false },
];

// Topic questions map (UZ — will be i18n-driven in production via AI)
const TOPIC_QUESTIONS: Record<string, string> = {
  diagnosis: "Asosiy tashxisingiz yoki holatingiz haqida aytib bering. Qachon qo'yilgan?",
  onset: "Holatingiz qachon boshlangan? Tug'ma mi yoki keyingi davrda paydo bo'lganmi?",
  treatments: "Hozirgacha qanday davolanish usullarini sinab ko'rdingiz? Qaysilari yordam berdi?",
  surgeries: "Biron-bir jarrohlik operatsiyalari bo'lganmi? Qachon va natijasi qanday bo'lgan?",
  medications: "Hozir qanday dori-darmonlar qabul qilasiz? Yon ta'sirlari bormi?",
  daily_life: "Kundalik hayotingizda eng katta qiyinchiliklar nima? Uyda, ishda yoki tashqarida.",
  mobility: "Harakatlanish imkoniyatingiz qanday? Yordamchi vositalar ishlataysizmi?",
  pain: "Og'riq darajangiz 1-10 orasida qanday? Qaysi joyda ko'proq og'riydi?",
  goals: "Sog'ayish uchun eng asosiy maqsadingiz nima? Nimaga erishmoqchisiz?",
  support: "Sizga kim yordam beradi? Oila a'zolari, do'stlar yoki mutaxassislar?",
};

interface MedicalHistoryIntakeProps {
  onComplete: (historyData: { topics: string[]; messages: ChatMessage[] }) => void;
  onSaveDraft: (historyData: { topics: string[]; messages: ChatMessage[] }) => void;
}

export function MedicalHistoryIntake({ onComplete, onSaveDraft }: MedicalHistoryIntakeProps) {
  const { t } = useTranslation('recovery');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [topics, setTopics] = useState([...MEDICAL_TOPICS.map(t => ({ ...t }))]);
  const [currentTopicIdx, setCurrentTopicIdx] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const answeredCount = topics.filter(t => t.answered).length;
  const completeness = Math.round((answeredCount / topics.length) * 100);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Send initial greeting
  useEffect(() => {
    const greeting: ChatMessage = {
      id: 'greeting',
      role: 'assistant',
      content: t('history.ai_greeting'),
      topic: 'diagnosis',
      timestamp: new Date(),
    };
    setMessages([greeting]);
  }, [t]);

  const addAIMessage = (content: string, topic?: string) => {
    setIsTyping(true);
    setTimeout(() => {
      const msg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant' as const,
        content,
        ...(topic !== undefined ? { topic } : {}),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, msg]);
      setIsTyping(false);
    }, 800 + Math.random() * 500);
  };

  const moveToNextTopic = () => {
    const nextIdx = currentTopicIdx + 1;
    const nextTopic = nextIdx < topics.length ? topics[nextIdx] : undefined;
    if (nextTopic) {
      setCurrentTopicIdx(nextIdx);
      const question = TOPIC_QUESTIONS[nextTopic.key] ?? '';
      addAIMessage(
        `${nextTopic.emoji} ${question}`,
        nextTopic.key
      );
    } else {
      // All topics done
      addAIMessage(
        "Rahmat! Barcha mavzular qamrab olindi. ✅\n\nEndi tibbiy hujjatlarni yuklash bosqichiga o'tishingiz mumkin."
      );
    }
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const currentKey = topics[currentTopicIdx]?.key;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      ...(currentKey ? { topic: currentKey } : {}),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Mark topic as answered
    setTopics(prev => {
      const updated = [...prev];
      if (updated[currentTopicIdx]) {
        updated[currentTopicIdx] = { ...updated[currentTopicIdx], answered: true };
      }
      return updated;
    });

    // AI acknowledgment + next question
    const currentTopic = topics[currentTopicIdx];
    const ackPhrases = [
      "Tushundim, rahmat.",
      "Bu muhim ma'lumot, rahmat.",
      "Yozib oldim.",
      "Tushunaman, davom etamiz.",
    ];
    const ack = ackPhrases[Math.floor(Math.random() * ackPhrases.length)];

    setTimeout(() => {
      const nextTopic = currentTopicIdx + 1 < topics.length ? topics[currentTopicIdx + 1] : undefined;
      if (nextTopic) {
        const question = TOPIC_QUESTIONS[nextTopic.key] ?? '';
        addAIMessage(
          `${ack}\n\n${nextTopic.emoji} ${question}`,
          nextTopic.key
        );
        setCurrentTopicIdx(prev => prev + 1);
      } else {
        addAIMessage(
          `${ack}\n\n✅ Barcha mavzular qamrab olindi! "Tayyor" tugmasini bosing.`
        );
      }
    }, 300);
  };

  const handleSkipTopic = () => {
    moveToNextTopic();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFinish = () => {
    const answeredTopics = topics.filter(t => t.answered).map(t => t.key);
    onComplete({ topics: answeredTopics, messages });
  };

  const handleSaveDraft = () => {
    const answeredTopics = topics.filter(t => t.answered).map(t => t.key);
    onSaveDraft({ topics: answeredTopics, messages });
  };

  const lastTopic = topics[topics.length - 1];
  const allDone = currentTopicIdx >= topics.length - 1 && (lastTopic?.answered ?? false);

  return (
    <div className="recovery-history">
      <h1 className="recovery-consent__heading">{t('history.heading')}</h1>
      <p className="recovery-consent__sub">{t('history.sub')}</p>

      <div className="recovery-history__layout">
        {/* Topic progress sidebar */}
        <aside className="recovery-history__sidebar" role="navigation" aria-label={t('history.topics_covered')}>
          <div className="recovery-history__topics-header">
            <span>{t('history.topics_covered')}</span>
            <span className="recovery-history__completeness">{completeness}%</span>
          </div>
          <div className="recovery-history__topics-list">
            {topics.map((topic, i) => (
              <div
                key={topic.key}
                className={`recovery-history__topic ${
                  topic.answered ? 'recovery-history__topic--done' :
                  i === currentTopicIdx ? 'recovery-history__topic--current' : ''
                }`}
              >
                <span className="recovery-history__topic-emoji">{topic.emoji}</span>
                <span className="recovery-history__topic-label">
                  {t(`documents.cat_${topic.key}`, topic.key.replace('_', ' '))}
                </span>
                {topic.answered && <CheckCircle size={14} style={{ color: 'var(--recovery-primary)', marginLeft: 'auto' }} aria-hidden="true" />}
              </div>
            ))}
          </div>
          <div className="recovery-history__progress-bar">
            <div className="recovery-history__progress-fill" style={{ width: `${completeness}%` }} />
          </div>
        </aside>

        {/* Chat area */}
        <div className="recovery-history__chat">
          <div className="recovery-history__messages" role="log" aria-live="polite">
            {messages.map((msg) => (
              <div key={msg.id} className={`recovery-history__msg recovery-history__msg--${msg.role}`}>
                <div className="recovery-history__msg-avatar">
                  {msg.role === 'assistant' ? (
                    <Bot size={18} aria-hidden="true" />
                  ) : (
                    <User size={18} aria-hidden="true" />
                  )}
                </div>
                <div className="recovery-history__msg-bubble">
                  {msg.content.split('\n').map((line, i) => (
                    <span key={i}>{line}<br /></span>
                  ))}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="recovery-history__msg recovery-history__msg--assistant">
                <div className="recovery-history__msg-avatar">
                  <Bot size={18} aria-hidden="true" />
                </div>
                <div className="recovery-history__msg-bubble recovery-history__msg-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="recovery-history__input-area">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('history.placeholder')}
              className="recovery-history__textarea"
              rows={2}
              disabled={isTyping}
              aria-label={t('history.placeholder')}
            />
            <div className="recovery-history__input-actions">
              <button
                className="recovery-btn recovery-btn--ghost"
                onClick={handleSkipTopic}
                disabled={isTyping || allDone}
                title={t('history.skip_question')}
              >
                <SkipForward size={16} aria-hidden="true" />
                {t('history.skip_question')}
              </button>
              <button
                className="recovery-btn recovery-btn--primary"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                style={{ padding: '8px 20px', minHeight: 40 }}
              >
                <Send size={16} aria-hidden="true" />
                {t('history.send')}
              </button>
            </div>
          </div>

          {/* Bottom actions */}
          <div className="recovery-history__bottom-actions">
            <button className="recovery-btn recovery-btn--secondary" onClick={handleSaveDraft}>
              <Save size={16} aria-hidden="true" />
              {t('history.save_draft')}
            </button>
            <button
              className="recovery-btn recovery-btn--primary"
              onClick={handleFinish}
              disabled={answeredCount < 2}
              style={{ opacity: answeredCount >= 2 ? 1 : 0.5 }}
            >
              {t('history.finish')}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
