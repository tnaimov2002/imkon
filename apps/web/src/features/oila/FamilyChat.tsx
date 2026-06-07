/**
 * FamilyChat — single-account household notes board backed by
 * public.family_messages (RLS: user_id = auth.uid()).
 *
 * HONEST SCOPE: this is NOT a multi-user realtime chat. Every row belongs to the
 * signed-in account holder, so the board is the household's own private notes
 * space (reminders, decisions, announcements). The copy reflects that — no fake
 * "online" status, no fabricated participant count, no read receipts.
 *
 * - Real list (fetchMessages) + real insert (addMessage) with optimistic append
 *   and rollback on failure.
 * - Loading / error / empty states; no DEMO data, no dead controls.
 * - Auto-scroll respects prefers-reduced-motion (instant scroll when set).
 * - Locale-aware date/time formatting via the active i18n language.
 * - Fully internationalised via the `oila` namespace.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Send, MessageCircle, AlertTriangle, Info } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useFamilyMessages } from './useOilaData';
import { addMessage, type FamilyMessageRow } from './oilaApi';
import { useReducedMotion } from './useReducedMotion';

interface FamilyChatProps {
  onBack: () => void;
}

function fmtLocaleOf(lang: string): string {
  // uz-cyrl has no native Intl dataset; fall back to uz.
  return lang === 'uz-cyrl' ? 'uz' : lang || 'uz';
}

export function FamilyChat({ onBack }: FamilyChatProps) {
  const { t, i18n } = useTranslation('oila');
  const { user } = useAuth();
  const { data: messages, loading, error, refetch } = useFamilyMessages();
  const reducedMotion = useReducedMotion();

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  // Optimistic rows held locally until refetch confirms; keyed off temp ids.
  const [optimistic, setOptimistic] = useState<FamilyMessageRow[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fmtLocale = useMemo(() => fmtLocaleOf(i18n.language), [i18n.language]);

  // Merge persisted rows with any still-pending optimistic rows (de-duplicated
  // once the real row arrives via refetch).
  const allMessages = useMemo(() => {
    if (optimistic.length === 0) return messages;
    const persistedContent = new Set(messages.map((m) => `${m.content}|${m.created_at}`));
    const stillPending = optimistic.filter((o) => !persistedContent.has(`${o.content}|${o.created_at}`));
    return [...messages, ...stillPending];
  }, [messages, optimistic]);

  // Drop optimistic rows once the canonical list catches up.
  useEffect(() => {
    if (optimistic.length === 0) return;
    setOptimistic((prev) =>
      prev.filter((o) => !messages.some((m) => m.content === o.content && m.created_at === o.created_at)),
    );
    // Only re-run when the persisted list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const scrollToEnd = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  useEffect(() => {
    scrollToEnd();
  }, [allMessages.length, scrollToEnd]);

  const formatTime = useCallback(
    (iso: string) =>
      new Intl.DateTimeFormat(fmtLocale, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso)),
    [fmtLocale],
  );

  const formatDateDivider = useCallback(
    (iso: string): string => {
      const date = new Date(iso);
      const today = new Date();
      if (date.toDateString() === today.toDateString()) return t('chat.today');
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) return t('chat.yesterday');
      return new Intl.DateTimeFormat(fmtLocale, { day: 'numeric', month: 'long' }).format(date);
    },
    [fmtLocale, t],
  );

  const handleSend = useCallback(async () => {
    const content = draft.trim();
    if (!content) return;
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    const createdAt = new Date().toISOString();
    const tempRow: FamilyMessageRow = {
      id: `temp-${createdAt}`,
      user_id: user.id,
      author_name: null,
      content,
      created_at: createdAt,
    };
    // Optimistic append.
    setOptimistic((prev) => [...prev, tempRow]);
    setDraft('');
    setSending(true);
    inputRef.current?.focus();

    const res = await addMessage({ user_id: user.id, content });
    setSending(false);

    if (res.error || !res.data) {
      // Roll back the optimistic row and restore the draft.
      setOptimistic((prev) => prev.filter((o) => o.id !== tempRow.id));
      setDraft(content);
      toast.error(t('chat.sendError'));
      return;
    }
    await refetch();
  }, [draft, user?.id, t, refetch]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        void handleSend();
      }
    },
    [handleSend],
  );

  // Group messages by date for dividers.
  const groups = useMemo(() => {
    const out: { date: string; key: string; rows: FamilyMessageRow[] }[] = [];
    let current: { date: string; key: string; rows: FamilyMessageRow[] } | null = null;
    for (const msg of allMessages) {
      const key = new Date(msg.created_at).toDateString();
      if (!current || current.key !== key) {
        current = { date: formatDateDivider(msg.created_at), key, rows: [] };
        out.push(current);
      }
      current.rows.push(msg);
    }
    return out;
  }, [allMessages, formatDateDivider]);

  return (
    <div className="oila-chat-wrap">
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="oila-section-title">{t('chat.title')}</h1>
          <p className="oila-section-subtitle">{t('chat.subtitle')}</p>
        </div>
      </div>

      <div className="oila-chat">
        {/* Honest scope notice — this is a private single-account board. */}
        <div className="oila-chat__notice" role="note">
          <Info className="h-4 w-4" aria-hidden="true" />
          <span>{t('chat.privacyNote')}</span>
        </div>

        <div className="oila-chat__messages" role="log" aria-label={t('chat.logLabel')} aria-live="polite">
          {loading ? (
            <div className="oila-chat__skeletons" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`oila-chat__bubble oila-chat__bubble--own oila-skeleton ${i % 2 === 0 ? '' : 'oila-chat__bubble--other'}`}
                  aria-hidden="true"
                >
                  <div className="oila-skeleton__line" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="oila-state oila-state--error" role="alert">
              <AlertTriangle className="h-8 w-8" aria-hidden="true" />
              <p>{t('common.loadError')}</p>
              <button className="oila-btn oila-btn--outline" onClick={() => void refetch()}>
                {t('common.retry')}
              </button>
            </div>
          ) : allMessages.length === 0 ? (
            <div className="oila-chat__empty">
              <MessageCircle className="h-10 w-10" aria-hidden="true" />
              <p className="oila-chat__empty-title">{t('chat.emptyTitle')}</p>
              <p className="oila-chat__empty-desc">{t('chat.emptyDesc')}</p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.key} className="oila-chat__group">
                <div className="oila-chat__date-divider">
                  <span>{group.date}</span>
                </div>
                {group.rows.map((msg) => {
                  const isPending = msg.id.startsWith('temp-');
                  return (
                    <div
                      key={msg.id}
                      className={`oila-chat__bubble oila-chat__bubble--own ${isPending ? 'oila-chat__bubble--pending' : ''}`}
                    >
                      {msg.author_name && <span className="oila-chat__sender">{msg.author_name}</span>}
                      <p className="oila-chat__text">{msg.content}</p>
                      <div className="oila-chat__meta">
                        <span className="oila-chat__time">{formatTime(msg.created_at)}</span>
                        {isPending && (
                          <span className="oila-chat__pending-label">{t('chat.sending')}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="oila-chat__input-bar">
          <label htmlFor="oila-chat-input" className="oila-visually-hidden">
            {t('chat.inputLabel')}
          </label>
          <input
            id="oila-chat-input"
            ref={inputRef}
            type="text"
            className="oila-chat__input"
            placeholder={t('chat.inputPlaceholder')}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading || !!error}
          />
          <button
            type="button"
            className="oila-chat__send-btn"
            onClick={() => void handleSend()}
            disabled={!draft.trim() || sending}
            aria-label={t('chat.sendCta')}
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
