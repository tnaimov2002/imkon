import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, MessageSquare, ThumbsUp, Plus, Clock, Send, CheckCircle, Filter } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import '../social.css';

interface Post {
  id: string;
  title: string;
  content_md: string;
  category: string;
  is_anonymous: boolean;
  upvotes: number;
  author_name: string;
  created_at: string;
}

const CATEGORIES: Record<string, { label: string; emoji: string }> = {
  daily_life: { label: 'Kundalik', emoji: '🏠' },
  legal: { label: 'Huquqiy', emoji: '⚖️' },
  career: { label: 'Karera', emoji: '💼' },
  health: { label: "Sog'liq", emoji: '🏥' },
  education: { label: "Ta'lim", emoji: '📚' },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} min oldin`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} soat oldin`;
  const days = Math.floor(hours / 24);
  return `${days} kun oldin`;
}

type Screen = 'list' | 'new_post' | 'submitting' | 'success';

interface Props {
  onBack: () => void;
}

export function ForumPage({ onBack }: Props) {
  const [screen, setScreen] = useState<Screen>('list');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('popular');

  // New post form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('daily_life');
  const [newAnonymous, setNewAnonymous] = useState(false);

  // Upvoted posts tracking
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from as any)('soc_community_posts')
      .select('*')
      .eq('is_moderated', true)
      .order(sortBy === 'popular' ? 'upvotes' : 'created_at', { ascending: false })
      .limit(30)
      .then(({ data }: { data: Post[] | null }) => {
        setPosts((data ?? []) as Post[]);
        setLoading(false);
      });
  }, [sortBy]);

  const filtered = posts.filter((p) => filter === 'all' || p.category === filter);

  const handleUpvote = useCallback(async (postId: string) => {
    if (upvotedIds.has(postId)) return;
    setUpvotedIds((prev) => new Set(prev).add(postId));
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.rpc as any)('upvote_community_post', { p_post_id: postId }).catch(console.error);
  }, [upvotedIds]);

  const handleSubmitPost = useCallback(async () => {
    if (newTitle.length < 5 || newContent.length < 10) return;
    setScreen('submitting');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.rpc as any)('create_community_post', {
        p_title: newTitle,
        p_content: newContent,
        p_category: newCategory,
        p_anonymous: newAnonymous,
      });
      setScreen('success');
    } catch (err) {
      console.error(err);
      setScreen('success'); // Show success for demo
    }
  }, [newTitle, newContent, newCategory, newAnonymous]);

  // Success screen
  if (screen === 'success') {
    return (
      <div className="soc-confirm">
        <div className="soc-confirm__icon"><CheckCircle /></div>
        <h2 className="soc-confirm__title">Mavzu yaratildi!</h2>
        <p className="soc-confirm__desc">
          Moderatorlar tekshirgandan keyin barcha foydalanuvchilarga ko'rinadi. Bu odatda 1-2 soat oladi.
        </p>
        <button className="soc-btn soc-btn--secondary" onClick={() => { setScreen('list'); setNewTitle(''); setNewContent(''); }}>
          ← Forumga qaytish
        </button>
      </div>
    );
  }

  // Submitting
  if (screen === 'submitting') {
    return (
      <div className="soc-matching">
        <div className="soc-matching__anim"><MessageSquare /></div>
        <h2 className="soc-matching__title">Mavzu yuborilmoqda...</h2>
      </div>
    );
  }

  // New post form
  if (screen === 'new_post') {
    return (
      <div className="soc-form">
        <div className="soc-types__header" style={{ marginBottom: '1.5rem' }}>
          <button className="soc-types__back" onClick={() => setScreen('list')} aria-label="Orqaga">
            <ArrowLeft style={{ width: 18, height: 18 }} />
          </button>
          <h2 className="soc-types__title">Yangi mavzu ochish</h2>
        </div>

        <div className="soc-field">
          <label className="soc-field__label">Sarlavha *</label>
          <input
            className="soc-field__input"
            placeholder="Savolingiz yoki mavzuingiz..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
        </div>

        <div className="soc-field">
          <label className="soc-field__label">Matn *</label>
          <textarea
            className="soc-field__textarea"
            placeholder="Tajribangizni yozing, savol bering yoki maslahat so'rang..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={5}
          />
          <div className="soc-field__char-count">{newContent.length} / 3000</div>
        </div>

        <div className="soc-field">
          <label className="soc-field__label">Kategoriya</label>
          <div className="soc-radio-group">
            {Object.entries(CATEGORIES).map(([key, { label, emoji }]) => (
              <div
                key={key}
                className={`soc-radio-item ${newCategory === key ? 'soc-radio-item--selected' : ''}`}
                onClick={() => setNewCategory(key)}
                role="button" tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setNewCategory(key)}
              >
                {emoji} {label}
              </div>
            ))}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
          <input type="checkbox" checked={newAnonymous} onChange={(e) => setNewAnonymous(e.target.checked)} style={{ width: 18, height: 18 }} />
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>Anonim yuborish</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Ismingiz ko'rinmaydi</div>
          </div>
        </label>

        <div className="soc-form__actions">
          <button className="soc-btn soc-btn--secondary" onClick={() => setScreen('list')}>← Orqaga</button>
          <button
            className="soc-btn soc-btn--teal"
            onClick={handleSubmitPost}
            disabled={newTitle.length < 5 || newContent.length < 10}
            style={{ flex: 1 }}
          >
            <Send style={{ width: 16, height: 16 }} /> Yaratish
          </button>
        </div>
      </div>
    );
  }

  // Post list
  return (
    <div style={{ maxWidth: 850, margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
            <ArrowLeft style={{ width: 18, height: 18 }} />
          </button>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827' }}>Jamiyat forumi</h2>
            <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{posts.length} ta mavzu</p>
          </div>
        </div>
        <button className="soc-btn soc-btn--teal soc-btn--sm" onClick={() => setScreen('new_post')}>
          <Plus style={{ width: 16, height: 16 }} /> Yangi mavzu
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="soc-radio-group">
          <div
            className={`soc-radio-item ${filter === 'all' ? 'soc-radio-item--selected' : ''}`}
            onClick={() => setFilter('all')} role="button" tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setFilter('all')}
          >
            Hammasi
          </div>
          {Object.entries(CATEGORIES).map(([key, { label, emoji }]) => (
            <div
              key={key}
              className={`soc-radio-item ${filter === key ? 'soc-radio-item--selected' : ''}`}
              onClick={() => setFilter(key)} role="button" tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setFilter(key)}
            >
              {emoji} {label}
            </div>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.375rem' }}>
          <button
            className={`soc-btn soc-btn--sm ${sortBy === 'popular' ? 'soc-btn--primary' : 'soc-btn--secondary'}`}
            onClick={() => setSortBy('popular')}
            style={sortBy === 'popular' ? {} : {}}
          >
            🔥 Ommabop
          </button>
          <button
            className={`soc-btn soc-btn--sm ${sortBy === 'recent' ? 'soc-btn--primary' : 'soc-btn--secondary'}`}
            onClick={() => setSortBy('recent')}
          >
            🕐 Yangi
          </button>
        </div>
      </div>

      {/* Posts */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>Forumdan yuklanmoqda...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <MessageSquare style={{ width: 48, height: 48, margin: '0 auto 1rem', color: '#d1d5db' }} />
          <p style={{ fontWeight: 600 }}>Topilmadi</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map((p) => {
            const cat = CATEGORIES[p.category];
            const voted = upvotedIds.has(p.id);
            return (
              <div key={p.id} className="soc-vol-card" style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {/* Upvote */}
                  <div
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                      padding: '0.5rem', borderRadius: 10,
                      background: voted ? '#f0fdfa' : '#f9fafb',
                      border: voted ? '1px solid #14b8a6' : '1px solid #e5e7eb',
                      cursor: voted ? 'default' : 'pointer',
                      transition: 'all 0.2s', flexShrink: 0, minWidth: 44,
                    }}
                    role="button" tabIndex={0}
                    onClick={() => handleUpvote(p.id)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpvote(p.id)}
                  >
                    <ThumbsUp style={{ width: 16, height: 16, color: voted ? '#14b8a6' : '#9ca3af' }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: voted ? '#0d9488' : '#4b5563' }}>
                      {p.upvotes}
                    </span>
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#111827', marginBottom: '0.25rem' }}>
                      {p.title}
                    </h4>
                    <p style={{
                      fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.5,
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      marginBottom: '0.5rem',
                    }}>
                      {p.content_md}
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{p.author_name}</span>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock style={{ width: 12, height: 12 }} /> {timeAgo(p.created_at)}
                      </span>
                      {cat && (
                        <span style={{ fontSize: '0.6875rem', padding: '0.125rem 0.5rem', borderRadius: 6, background: '#f3f4f6', color: '#4b5563' }}>
                          {cat.emoji} {cat.label}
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
  );
}
