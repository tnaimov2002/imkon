import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, MessageSquare, ThumbsUp, Plus, Clock, Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchCommunityPosts,
  createCommunityPost,
  upvoteCommunityPost,
  getSocialErrorMessage,
  type CommunityPost,
} from '../socialApi';
import '../social.css';

const CATEGORY_EMOJI: Record<string, string> = {
  daily_life: '🏠', legal: '⚖️', career: '💼', health: '🏥', education: '📚',
};

const TITLE_MIN = 5;
const TITLE_MAX = 200;
const CONTENT_MIN = 10;
const CONTENT_MAX = 3000;

type Screen = 'list' | 'new_post' | 'submitting' | 'success';
type LoadState = 'loading' | 'ready' | 'error';

interface Props {
  onBack: () => void;
}

export function ForumPage({ onBack }: Props) {
  const { t } = useTranslation('social');
  const { session } = useAuth();
  const [screen, setScreen] = useState<Screen>('list');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('popular');

  // New post form (draft is preserved across submit failures)
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('daily_life');
  const [newAnonymous, setNewAnonymous] = useState(false);

  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());

  const timeAgo = useCallback((dateStr: string): string => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return t('forum.time.minutes', { count: Math.max(0, mins) });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('forum.time.hours', { count: hours });
    const days = Math.floor(hours / 24);
    return t('forum.time.days', { count: days });
  }, [t]);

  const load = useCallback(() => {
    setState('loading');
    fetchCommunityPosts(undefined, sortBy)
      .then((rows) => {
        setPosts(rows);
        setState('ready');
      })
      .catch((err) => {
        console.error('fetchCommunityPosts failed:', getSocialErrorMessage(err));
        setState('error');
      });
  }, [sortBy]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = posts.filter((p) => filter === 'all' || p.category === filter);

  const handleUpvote = useCallback(
    async (postId: string) => {
      if (upvotedIds.has(postId)) return;
      if (!session?.user?.id) {
        toast.error(t('common.sign_in_required'));
        return;
      }

      // Optimistic update
      setUpvotedIds((prev) => new Set(prev).add(postId));
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p)));

      try {
        await upvoteCommunityPost(postId);
      } catch (err) {
        // Roll back the optimistic increment on failure.
        console.error('upvoteCommunityPost failed:', getSocialErrorMessage(err));
        setUpvotedIds((prev) => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, upvotes: Math.max(0, p.upvotes - 1) } : p)));
        toast.error(t('forum.upvote_error'));
      }
    },
    [upvotedIds, session?.user?.id, t]
  );

  const canSubmit = newTitle.trim().length >= TITLE_MIN && newContent.trim().length >= CONTENT_MIN;

  const handleSubmitPost = useCallback(async () => {
    if (!canSubmit) return;
    if (!session?.user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setScreen('submitting');
    try {
      await createCommunityPost({
        title: newTitle.trim(),
        content: newContent.trim(),
        category: newCategory,
        anonymous: newAnonymous,
      });
      setScreen('success');
    } catch (err) {
      // HONEST: never show success on failure. Keep the draft and return to the form.
      console.error('createCommunityPost failed:', getSocialErrorMessage(err));
      toast.error(t('forum.new_post.submit_error'));
      setScreen('new_post');
    }
  }, [canSubmit, session?.user?.id, newTitle, newContent, newCategory, newAnonymous, t]);

  /* ── Success ── */
  if (screen === 'success') {
    return (
      <div className="soc-confirm" aria-live="polite">
        <div className="soc-confirm__icon"><CheckCircle aria-hidden="true" /></div>
        <h2 className="soc-confirm__title">{t('forum.success.title')}</h2>
        <p className="soc-confirm__desc">{t('forum.success.desc')}</p>
        <button
          type="button"
          className="soc-btn soc-btn--secondary"
          onClick={() => { setScreen('list'); setNewTitle(''); setNewContent(''); load(); }}
        >
          <ArrowLeft style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('common.back')}
        </button>
      </div>
    );
  }

  /* ── Submitting ── */
  if (screen === 'submitting') {
    return (
      <div className="soc-matching" aria-live="polite" aria-busy="true">
        <div className="soc-matching__anim"><MessageSquare aria-hidden="true" /></div>
        <h2 className="soc-matching__title">{t('forum.new_post.submitting')}</h2>
      </div>
    );
  }

  /* ── New post form ── */
  if (screen === 'new_post') {
    return (
      <div className="soc-form">
        <div className="soc-types__header" style={{ marginBottom: '1.5rem' }}>
          <button type="button" className="soc-types__back" onClick={() => setScreen('list')} aria-label={t('common.back')}>
            <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
          </button>
          <h2 className="soc-types__title">{t('forum.new_post.title')}</h2>
        </div>

        <div className="soc-field">
          <label className="soc-field__label" htmlFor="post-title">{t('forum.new_post.title_label')} *</label>
          <input
            id="post-title"
            className="soc-field__input"
            maxLength={TITLE_MAX}
            placeholder={t('forum.new_post.title_placeholder')}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
        </div>

        <div className="soc-field">
          <label className="soc-field__label" htmlFor="post-content">{t('forum.new_post.content_label')} *</label>
          <textarea
            id="post-content"
            className="soc-field__textarea"
            maxLength={CONTENT_MAX}
            placeholder={t('forum.new_post.content_placeholder')}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={5}
          />
          <div className="soc-field__char-count">{t('forum.new_post.char_count', { count: newContent.length })}</div>
        </div>

        <div className="soc-field">
          <span className="soc-field__label">{t('forum.new_post.category_label')}</span>
          <div className="soc-radio-group" role="radiogroup" aria-label={t('forum.new_post.category_label')}>
            {Object.entries(CATEGORY_EMOJI).map(([key, emoji]) => (
              <button
                key={key}
                type="button" role="radio" aria-checked={newCategory === key}
                className={`soc-radio-item ${newCategory === key ? 'soc-radio-item--selected' : ''}`}
                onClick={() => setNewCategory(key)}
              >
                <span aria-hidden="true">{emoji} </span>{t(`forum.category.${key}`)}
              </button>
            ))}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
          <input type="checkbox" checked={newAnonymous} onChange={(e) => setNewAnonymous(e.target.checked)} style={{ width: 18, height: 18 }} aria-label={t('forum.new_post.anonymous_label')} />
          <span>
            <span style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>{t('forum.new_post.anonymous_label')}</span>
            <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>{t('forum.new_post.anonymous_desc')}</span>
          </span>
        </label>

        <div className="soc-form__actions">
          <button type="button" className="soc-btn soc-btn--secondary" onClick={() => setScreen('list')}>{t('common.back')}</button>
          <button
            type="button"
            className="soc-btn soc-btn--teal"
            onClick={handleSubmitPost}
            disabled={!canSubmit}
            style={{ flex: 1 }}
          >
            <Send style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('forum.new_post.create')}
          </button>
        </div>
      </div>
    );
  }

  /* ── Post list ── */
  return (
    <div style={{ maxWidth: 850, margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button type="button" className="soc-types__back" onClick={onBack} aria-label={t('common.back')}>
            <ArrowLeft style={{ width: 18, height: 18 }} aria-hidden="true" />
          </button>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827' }}>{t('forum.title')}</h2>
            <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{t('forum.count', { count: posts.length })}</p>
          </div>
        </div>
        <button type="button" className="soc-btn soc-btn--teal soc-btn--sm" onClick={() => setScreen('new_post')}>
          <Plus style={{ width: 16, height: 16 }} aria-hidden="true" /> {t('forum.new_topic')}
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="soc-radio-group" role="radiogroup" aria-label={t('forum.title')}>
          <button
            type="button" role="radio" aria-checked={filter === 'all'}
            className={`soc-radio-item ${filter === 'all' ? 'soc-radio-item--selected' : ''}`}
            onClick={() => setFilter('all')}
          >
            {t('forum.filter_all')}
          </button>
          {Object.entries(CATEGORY_EMOJI).map(([key, emoji]) => (
            <button
              key={key}
              type="button" role="radio" aria-checked={filter === key}
              className={`soc-radio-item ${filter === key ? 'soc-radio-item--selected' : ''}`}
              onClick={() => setFilter(key)}
            >
              <span aria-hidden="true">{emoji} </span>{t(`forum.category.${key}`)}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.375rem' }} role="group" aria-label={t('forum.sort_popular')}>
          <button
            type="button"
            aria-pressed={sortBy === 'popular'}
            className={`soc-btn soc-btn--sm ${sortBy === 'popular' ? 'soc-btn--primary' : 'soc-btn--secondary'}`}
            onClick={() => setSortBy('popular')}
          >
            🔥 {t('forum.sort_popular')}
          </button>
          <button
            type="button"
            aria-pressed={sortBy === 'recent'}
            className={`soc-btn soc-btn--sm ${sortBy === 'recent' ? 'soc-btn--primary' : 'soc-btn--secondary'}`}
            onClick={() => setSortBy('recent')}
          >
            🕐 {t('forum.sort_recent')}
          </button>
        </div>
      </div>

      {/* Posts / states */}
      <div aria-live="polite">
        {state === 'loading' ? (
          <div className="soc-state">
            <Loader2 style={{ width: 32, height: 32, margin: '0 auto' }} aria-hidden="true" className="soc-spin" />
            <p className="soc-state__desc">{t('forum.loading')}</p>
          </div>
        ) : state === 'error' ? (
          <div className="soc-state">
            <AlertCircle style={{ width: 48, height: 48, margin: '0 auto', color: 'var(--soc-rose-500)' }} aria-hidden="true" />
            <p className="soc-state__title">{t('forum.load_error')}</p>
            <button type="button" className="soc-btn soc-btn--secondary soc-btn--sm" style={{ marginTop: '0.75rem' }} onClick={load}>
              {t('common.retry')}
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="soc-state">
            <MessageSquare style={{ width: 48, height: 48, margin: '0 auto', color: '#d1d5db' }} aria-hidden="true" />
            <p className="soc-state__title">{t('forum.empty')}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filtered.map((p) => {
              const voted = upvotedIds.has(p.id);
              return (
                <div key={p.id} className="soc-vol-card" style={{ cursor: 'default' }}>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      type="button"
                      className={`soc-upvote ${voted ? 'soc-upvote--voted' : ''}`}
                      onClick={() => handleUpvote(p.id)}
                      disabled={voted}
                      aria-label={voted ? t('forum.upvoted_label', { count: p.upvotes }) : t('forum.upvote_label', { count: p.upvotes })}
                      aria-pressed={voted}
                    >
                      <ThumbsUp style={{ width: 16, height: 16, color: voted ? '#14b8a6' : '#9ca3af' }} aria-hidden="true" />
                      <span className="soc-upvote__count">{p.upvotes}</span>
                    </button>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827', marginBottom: '0.25rem' }}>{p.title}</h3>
                      <p style={{ fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '0.5rem' }}>
                        {p.content_md}
                      </p>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{p.author_name}</span>
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Clock style={{ width: 12, height: 12 }} aria-hidden="true" /> {timeAgo(p.created_at)}
                        </span>
                        {CATEGORY_EMOJI[p.category] && (
                          <span style={{ fontSize: '0.6875rem', padding: '0.125rem 0.5rem', borderRadius: 6, background: '#f3f4f6', color: '#4b5563' }}>
                            <span aria-hidden="true">{CATEGORY_EMOJI[p.category]} </span>{t(`forum.category.${p.category}`)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
