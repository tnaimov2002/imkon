/**
 * ParentCommunity — Support community for parents of children with disabilities.
 *
 * Forum: real public.forum_posts / forum_replies (public read, authed write).
 *   - New-post and reply composers insert real rows; reply counts are real.
 *   - There is NO per-user like table, so we show the stored likes_count as a
 *     read-only number (no toggle) — honest about the absent feature.
 * Groups: real mh_support_groups. "Join" inserts an honest membership request
 *   (status='requested') into mh_group_memberships — never a fabricated approval.
 * WAI-ARIA tabs pattern with arrow-key navigation and managed focus.
 */
import { useCallback, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  MessageCircle,
  Users,
  ThumbsUp,
  Clock,
  Calendar,
  Plus,
  Send,
  AlertCircle,
  Check,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useForumPosts, useSupportGroups } from './useBolalarData';
import {
  createForumPost,
  createForumReply,
  fetchReplies,
  requestJoinGroup,
  pickLocalized,
  type ForumPostRow,
  type ForumReplyRow,
  type SupportGroupRow,
} from './bolalarApi';

interface ParentCommunityProps {
  onBack: () => void;
}

type Tab = 'forum' | 'groups';

type Translate = ReturnType<typeof useTranslation>['t'];

function timeAgo(iso: string | null, t: Translate): string {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t('community.now');
  if (mins < 60) return t('community.minsAgo', { count: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t('community.hoursAgo', { count: hours });
  const days = Math.floor(hours / 24);
  return t('community.daysAgo', { count: days });
}

export function ParentCommunity({ onBack }: ParentCommunityProps) {
  const { t } = useTranslation('bolalar');
  const [activeTab, setActiveTab] = useState<Tab>('forum');
  const forumTabRef = useRef<HTMLButtonElement>(null);
  const groupsTabRef = useRef<HTMLButtonElement>(null);

  const onTabKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab((prev) => {
        const next = prev === 'forum' ? 'groups' : 'forum';
        (next === 'forum' ? forumTabRef : groupsTabRef).current?.focus();
        return next;
      });
    }
  }, []);

  return (
    <div className="bolalar-community">
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="bolalar-section-header__text">
          <h1 className="bolalar-section-title">{t('community.title')}</h1>
          <p className="bolalar-section-subtitle">{t('community.subtitle')}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bolalar-tabs" role="tablist" aria-label={t('community.tabsLabel')}>
        <button
          ref={forumTabRef}
          id="bolalar-tab-forum"
          role="tab"
          aria-selected={activeTab === 'forum'}
          aria-controls="bolalar-panel-forum"
          tabIndex={activeTab === 'forum' ? 0 : -1}
          className={`bolalar-tab ${activeTab === 'forum' ? 'bolalar-tab--active' : ''}`}
          onClick={() => setActiveTab('forum')}
          onKeyDown={onTabKeyDown}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {t('community.forumTab')}
        </button>
        <button
          ref={groupsTabRef}
          id="bolalar-tab-groups"
          role="tab"
          aria-selected={activeTab === 'groups'}
          aria-controls="bolalar-panel-groups"
          tabIndex={activeTab === 'groups' ? 0 : -1}
          className={`bolalar-tab ${activeTab === 'groups' ? 'bolalar-tab--active' : ''}`}
          onClick={() => setActiveTab('groups')}
          onKeyDown={onTabKeyDown}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          {t('community.groupsTab')}
        </button>
      </div>

      <div
        id="bolalar-panel-forum"
        role="tabpanel"
        aria-labelledby="bolalar-tab-forum"
        hidden={activeTab !== 'forum'}
      >
        {activeTab === 'forum' && <ForumPanel timeAgoFn={timeAgo} />}
      </div>
      <div
        id="bolalar-panel-groups"
        role="tabpanel"
        aria-labelledby="bolalar-tab-groups"
        hidden={activeTab !== 'groups'}
      >
        {activeTab === 'groups' && <GroupsPanel />}
      </div>
    </div>
  );
}

/* ── Forum panel ── */

interface ForumPanelProps {
  timeAgoFn: (iso: string | null, t: Translate) => string;
}

function ForumPanel({ timeAgoFn }: ForumPanelProps) {
  const { t } = useTranslation('bolalar');
  const { user } = useAuth();
  const { data: posts, loading, error, refetch, setData } = useForumPosts();

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const submitPost = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!user?.id) {
        toast.error(t('common.signInRequired'));
        return;
      }
      if (title.trim().length < 3 || !content.trim()) {
        toast.error(t('community.postValidation'));
        return;
      }
      setSubmitting(true);
      const result = await createForumPost({ user_id: user.id, title, content });
      setSubmitting(false);
      if (result.error || !result.data) {
        toast.error(t('community.postFailed'));
        return;
      }
      toast.success(t('community.postCreated'));
      setData((prev) => [result.data as ForumPostRow, ...prev]);
      setTitle('');
      setContent('');
      setComposerOpen(false);
    },
    [user?.id, title, content, setData, t],
  );

  return (
    <div className="bolalar-forum-wrap">
      <div className="bolalar-forum-toolbar">
        <button
          className="bolalar-btn bolalar-btn--primary"
          onClick={() => setComposerOpen((v) => !v)}
          aria-expanded={composerOpen}
          aria-controls="bolalar-post-composer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('community.newPost')}
        </button>
      </div>

      {composerOpen && (
        <form id="bolalar-post-composer" className="bolalar-composer" onSubmit={submitPost}>
          <div className="bolalar-field">
            <label htmlFor="bolalar-post-title" className="bolalar-label">
              {t('community.postTitle')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="bolalar-post-title"
              className="bolalar-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
            />
          </div>
          <div className="bolalar-field">
            <label htmlFor="bolalar-post-content" className="bolalar-label">
              {t('community.postContent')} <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="bolalar-post-content"
              className="bolalar-input bolalar-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={5000}
              rows={4}
              required
            />
          </div>
          <div className="bolalar-form__actions">
            <button
              type="button"
              className="bolalar-btn bolalar-btn--outline"
              onClick={() => setComposerOpen(false)}
              disabled={submitting}
            >
              {t('common.cancel')}
            </button>
            <button type="submit" className="bolalar-btn bolalar-btn--primary" disabled={submitting}>
              {submitting ? t('common.saving') : t('community.publish')}
            </button>
          </div>
        </form>
      )}

      {/* Loading */}
      {loading && (
        <div className="bolalar-forum" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bolalar-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bolalar-state bolalar-state--error" role="alert">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
          <p>{t('common.error')}</p>
          <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && posts.length === 0 && (
        <div className="bolalar-state bolalar-state--empty">
          <MessageCircle className="h-10 w-10" aria-hidden="true" />
          <h2 className="bolalar-state__title">{t('community.forumEmptyTitle')}</h2>
          <p className="bolalar-state__desc">{t('community.forumEmptyDesc')}</p>
        </div>
      )}

      {/* List */}
      {!loading && !error && posts.length > 0 && (
        <div className="bolalar-forum">
          {posts.map((post) => (
            <ForumPost
              key={post.id}
              post={post}
              expanded={expandedId === post.id}
              onToggle={() => setExpandedId(expandedId === post.id ? null : post.id)}
              timeAgoFn={timeAgoFn}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface ForumPostProps {
  post: ForumPostRow;
  expanded: boolean;
  onToggle: () => void;
  timeAgoFn: (iso: string | null, t: Translate) => string;
}

function ForumPost({ post, expanded, onToggle, timeAgoFn }: ForumPostProps) {
  const { t } = useTranslation('bolalar');
  const { user } = useAuth();

  const [replies, setReplies] = useState<ForumReplyRow[]>([]);
  const [repliesLoaded, setRepliesLoaded] = useState(false);
  const [repliesLoading, setRepliesLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [replyCount, setReplyCount] = useState(post.replies_count ?? 0);

  const loadReplies = useCallback(async () => {
    setRepliesLoading(true);
    const result = await fetchReplies(post.id);
    setReplies(result.data);
    setReplyCount(result.data.length);
    setRepliesLoaded(true);
    setRepliesLoading(false);
  }, [post.id]);

  const handleToggle = useCallback(() => {
    onToggle();
    if (!expanded && !repliesLoaded) void loadReplies();
  }, [onToggle, expanded, repliesLoaded, loadReplies]);

  const submitReply = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!user?.id) {
        toast.error(t('common.signInRequired'));
        return;
      }
      if (!replyText.trim()) return;
      setSending(true);
      const result = await createForumReply({ post_id: post.id, user_id: user.id, content: replyText });
      setSending(false);
      if (result.error || !result.data) {
        toast.error(t('community.replyFailed'));
        return;
      }
      toast.success(t('community.replyPosted'));
      setReplies((prev) => [...prev, result.data as ForumReplyRow]);
      setReplyCount((c) => c + 1);
      setReplyText('');
    },
    [user?.id, replyText, post.id, t],
  );

  return (
    <article className="bolalar-forum-post">
      <div className="bolalar-forum-post__header">
        <div className="bolalar-forum-post__avatar" aria-hidden="true">
          {(post.title.charAt(0) || '•').toUpperCase()}
        </div>
        <div>
          <span className="bolalar-forum-post__author">{t('community.parent')}</span>
          <span className="bolalar-forum-post__time">
            <Clock className="h-3 w-3" aria-hidden="true" /> {timeAgoFn(post.created_at, t)}
          </span>
        </div>
      </div>
      <h3 className="bolalar-forum-post__title">{post.title}</h3>
      <p className="bolalar-forum-post__preview">{post.content}</p>
      <div className="bolalar-forum-post__actions">
        {/* Likes are a read-only count: there is no per-user like table yet. */}
        <span className="bolalar-forum-action bolalar-forum-action--static" aria-label={t('community.likesAria', { count: post.likes_count ?? 0 })}>
          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          {post.likes_count ?? 0}
        </span>
        <button
          className="bolalar-forum-action"
          onClick={handleToggle}
          aria-expanded={expanded}
          aria-controls={`bolalar-replies-${post.id}`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {t('community.repliesCount', { count: replyCount })}
        </button>
      </div>

      <div id={`bolalar-replies-${post.id}`} className="bolalar-replies" hidden={!expanded}>
        {repliesLoading && (
          <p className="bolalar-replies__loading">
            <Loader2 className="h-4 w-4 bolalar-spin" aria-hidden="true" /> {t('common.loading')}
          </p>
        )}
        {repliesLoaded && replies.length === 0 && !repliesLoading && (
          <p className="bolalar-replies__empty">{t('community.noReplies')}</p>
        )}
        {replies.map((r) => (
          <div key={r.id} className="bolalar-reply">
            <span className="bolalar-reply__author">{t('community.parent')}</span>
            <p className="bolalar-reply__content">{r.content}</p>
          </div>
        ))}

        <form className="bolalar-reply-form" onSubmit={submitReply}>
          <label htmlFor={`bolalar-reply-input-${post.id}`} className="bolalar-sr-only">
            {t('community.replyLabel')}
          </label>
          <input
            id={`bolalar-reply-input-${post.id}`}
            className="bolalar-input"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={t('community.replyPlaceholder')}
            maxLength={3000}
          />
          <button
            type="submit"
            className="bolalar-btn bolalar-btn--primary bolalar-btn--sm"
            disabled={sending || !replyText.trim()}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {sending ? t('common.saving') : t('community.send')}
          </button>
        </form>
      </div>
    </article>
  );
}

/* ── Groups panel ── */

function GroupsPanel() {
  const { t, i18n } = useTranslation('bolalar');
  const { user } = useAuth();
  const { groups, memberships, loading, error, refetch, setMemberships } = useSupportGroups();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const membershipStatus = useCallback(
    (groupId: string): string | null => {
      const m = memberships.find((x) => x.group_id === groupId);
      return m?.status ?? null;
    },
    [memberships],
  );

  const join = useCallback(
    async (group: SupportGroupRow) => {
      if (!user?.id) {
        toast.error(t('common.signInRequired'));
        return;
      }
      setPendingId(group.id);
      const result = await requestJoinGroup({ group_id: group.id, user_id: user.id });
      setPendingId(null);
      if (result.error || !result.data) {
        toast.error(t('community.joinFailed'));
        return;
      }
      toast.success(t('community.joinRequested'));
      setMemberships((prev) => [...prev, result.data!]);
    },
    [user?.id, setMemberships, t],
  );

  if (loading) {
    return (
      <div className="bolalar-groups" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bolalar-skeleton-card" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bolalar-state bolalar-state--error" role="alert">
        <AlertCircle className="h-8 w-8" aria-hidden="true" />
        <p>{t('common.error')}</p>
        <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm" onClick={() => void refetch()}>
          {t('common.retry')}
        </button>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="bolalar-state bolalar-state--empty">
        <Users className="h-10 w-10" aria-hidden="true" />
        <p className="bolalar-state__desc">{t('community.groupsEmpty')}</p>
      </div>
    );
  }

  return (
    <div className="bolalar-groups">
      {groups.map((group) => {
        const status = membershipStatus(group.id);
        const name = pickLocalized(group.name, i18n.language);
        const desc = pickLocalized(group.description, i18n.language);
        const schedule = group.schedule;
        return (
          <div key={group.id} className="bolalar-group-card">
            <div className="bolalar-group-card__emoji" aria-hidden="true">
              🤝
            </div>
            <div className="bolalar-group-card__content">
              <h3 className="bolalar-group-card__name">{name}</h3>
              {desc && <p className="bolalar-group-card__desc">{desc}</p>}
              <div className="bolalar-group-card__meta">
                <span>
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                  {t('community.memberCount', { count: group.member_count ?? 0 })}
                </span>
                {schedule?.day && schedule?.time && (
                  <span className="bolalar-group-card__meeting">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(`weekday.${schedule.day}`, { defaultValue: schedule.day })}, {schedule.time}
                  </span>
                )}
              </div>
            </div>
            {status ? (
              <span className="bolalar-group-status" aria-live="polite">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {status === 'approved' || status === 'active'
                  ? t('community.member')
                  : t('community.requested')}
              </span>
            ) : (
              <button
                className="bolalar-btn bolalar-btn--outline bolalar-btn--sm"
                onClick={() => void join(group)}
                disabled={pendingId === group.id}
              >
                {pendingId === group.id ? t('common.saving') : t('community.join')}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
