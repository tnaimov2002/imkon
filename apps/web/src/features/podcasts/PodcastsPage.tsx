import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Headphones, Mic, Play, Clock, Heart, Share2, Search,
  Rss, AlertCircle, FileText, Info, ListMusic,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthProvider';
import { AudioPlayer } from './AudioPlayer';
import { useFavorites } from './useFavorites';
import {
  fetchEpisodes, recordListen, subscribePodcasts, registerContributorInterest,
  type EpisodeRow,
} from './podcastsApi';
import './podcasts.css';

/* ── Helpers ── */

function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return '—';
  const m = Math.round(seconds / 60);
  return `${m}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ── Episode list row ── */

interface EpisodeItemProps {
  episode: EpisodeRow;
  isActive: boolean;
  isFavorite: boolean;
  onPlay: (ep: EpisodeRow) => void;
  onToggleFavorite: (ep: EpisodeRow) => void;
  onShare: (ep: EpisodeRow) => void;
}

function EpisodeItem({
  episode, isActive, isFavorite, onPlay, onToggleFavorite, onShare,
}: EpisodeItemProps) {
  const { t } = useTranslation('podcasts');
  const minutes = formatDuration(episode.duration_seconds);

  return (
    <li>
      <div
        className={cn(
          'flex items-start gap-3 p-3 rounded-xl border transition-shadow hover:shadow-sm',
          isActive && 'ring-2 ring-[#0050b3]',
        )}
        style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
      >
        <button
          type="button"
          onClick={() => onPlay(episode)}
          className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center shrink-0 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]"
          aria-label={t('list.play_episode', { title: episode.title })}
          aria-pressed={isActive}
        >
          <Play className="h-4 w-4 text-[#0050b3] ml-0.5" aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
            {episode.title}
          </div>
          {episode.speaker_name && (
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              {episode.speaker_name}
            </div>
          )}
          {episode.description && (
            <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--theme-text-secondary)' }}>
              {episode.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {minutes !== '—' && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" /> {t('list.minutes', { count: Number(minutes) })}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Headphones className="h-3 w-3" aria-hidden="true" /> {t('list.listens', { count: episode.listen_count ?? 0 })}
            </span>
            {episode.published_at && <span>{formatDate(episode.published_at)}</span>}
            {episode.category && <Badge variant="info" size="sm">{episode.category}</Badge>}
            {/* Honest transcript state */}
            {episode.transcript ? (
              <Badge variant="success" size="sm">{t('list.has_transcript')}</Badge>
            ) : (
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3 w-3" aria-hidden="true" /> {t('list.no_transcript')}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(episode)}
            className="p-2 rounded-lg hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={isFavorite ? t('list.unfavorite', { title: episode.title }) : t('list.favorite', { title: episode.title })}
            aria-pressed={isFavorite}
          >
            <Heart
              className={cn('h-4 w-4', isFavorite && 'fill-red-500 text-red-500')}
              style={!isFavorite ? { color: 'var(--theme-text-muted)' } : undefined}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => onShare(episode)}
            className="p-2 rounded-lg hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={t('list.share', { title: episode.title })}
          >
            <Share2 className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}

/* ── Main Page ── */

export function PodcastsPage() {
  const { t } = useTranslation('podcasts');
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const contributorDialog = useDialog();

  const [episodes, setEpisodes] = useState<EpisodeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [contributorMessage, setContributorMessage] = useState('');
  const [submittingInterest, setSubmittingInterest] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchEpisodes();
    if (res.error) {
      setError(res.error);
      setEpisodes([]);
    } else {
      setEpisodes(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const ep of episodes) if (ep.category) set.add(ep.category);
    return Array.from(set).sort();
  }, [episodes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return episodes.filter((ep) => {
      if (categoryFilter !== 'all' && ep.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        (ep.speaker_name ?? '').toLowerCase().includes(q) ||
        (ep.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [episodes, categoryFilter, query]);

  const activeEpisode = useMemo(
    () => episodes.find((e) => e.id === activeId) ?? null,
    [episodes, activeId],
  );

  const handlePlay = useCallback((ep: EpisodeRow) => {
    setActiveId(ep.id);
  }, []);

  const handlePlayStart = useCallback(() => {
    if (activeId) void recordListen(activeId);
  }, [activeId]);

  const handleToggleFavorite = useCallback(
    (ep: EpisodeRow) => {
      const nowFav = toggleFavorite(ep.id);
      toast.success(nowFav ? t('toast.favorited') : t('toast.unfavorited'), {
        description: t('toast.favorite_scope'),
      });
    },
    [toggleFavorite, t],
  );

  const handleShare = useCallback(
    async (ep: EpisodeRow) => {
      const shareData = {
        title: ep.title,
        text: ep.speaker_name ? `${ep.title} — ${ep.speaker_name}` : ep.title,
        url: window.location.href,
      };
      try {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share(shareData);
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
          toast.success(t('toast.share_copied'));
          return;
        }
        toast.error(t('toast.share_unsupported'));
      } catch (e) {
        // User cancelling the native share sheet throws AbortError — stay silent.
        if (e instanceof DOMException && e.name === 'AbortError') return;
        toast.error(t('toast.share_failed'));
      }
    },
    [t],
  );

  const handleSubscribe = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('toast.auth_required'));
      return;
    }
    setSubscribing(true);
    const res = await subscribePodcasts({
      user_id: user.id,
      title: t('notify.subscribe_title'),
      body: t('notify.subscribe_body'),
    });
    setSubscribing(false);
    if (res.error || !res.data) {
      toast.error(t('toast.subscribe_failed'));
      return;
    }
    toast.success(t('toast.subscribed'), { description: t('toast.subscribed_desc') });
  }, [user, t]);

  const handleSubmitInterest = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('toast.auth_required'));
      return;
    }
    setSubmittingInterest(true);
    const note = contributorMessage.trim();
    const res = await registerContributorInterest({
      user_id: user.id,
      title: t('notify.contributor_title'),
      body: note ? `${t('notify.contributor_body')}\n\n${note}` : t('notify.contributor_body'),
    });
    setSubmittingInterest(false);
    if (res.error || !res.data) {
      toast.error(t('toast.interest_failed'));
      return;
    }
    setContributorMessage('');
    contributorDialog.close();
    toast.success(t('toast.interest_sent'), { description: t('toast.interest_desc') });
  }, [user, contributorMessage, contributorDialog, t]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div
        className="rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #1e40af 40%, #3b82f6 100%)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Headphones className="h-6 w-6 text-blue-300" aria-hidden="true" />
          <Badge variant="info" size="sm" className="bg-blue-400/20 text-blue-100 border border-blue-400/30">
            {t('hero.badge')}
          </Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-blue-100 max-w-2xl text-sm">{t('hero.subtitle')}</p>
        <div className="flex flex-wrap gap-3 mt-4">
          <Button onClick={handleSubscribe} isLoading={subscribing} className="bg-blue-500 hover:bg-blue-600 text-white">
            <Rss className="h-4 w-4" aria-hidden="true" /> {t('hero.subscribe')}
          </Button>
          <Button
            variant="outline"
            onClick={contributorDialog.open}
            className="border-blue-300/60 text-blue-50 hover:bg-blue-400/10"
          >
            <Mic className="h-4 w-4" aria-hidden="true" /> {t('hero.become_contributor')}
          </Button>
        </div>
      </div>

      {/* Active player */}
      {activeEpisode && (
        <section aria-label={t('player.section_label')}>
          <AudioPlayer
            key={activeEpisode.id}
            src={activeEpisode.audio_url}
            title={activeEpisode.title}
            subtitle={activeEpisode.speaker_name ?? undefined}
            fallbackDurationSeconds={activeEpisode.duration_seconds}
            onPlayStart={handlePlayStart}
          />
          {/* Honest transcript area for the active episode */}
          {!activeEpisode.transcript && (
            <p className="mt-2 text-xs inline-flex items-center gap-1.5" style={{ color: 'var(--theme-text-muted)' }}>
              <Info className="h-3.5 w-3.5" aria-hidden="true" /> {t('player.transcript_unavailable')}
            </p>
          )}
        </section>
      )}

      {/* Search + filters */}
      <Card>
        <CardContent className="py-4 space-y-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: 'var(--theme-text-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.label')}
              className="w-full pl-9 pr-3 h-11 rounded-lg border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)', color: 'var(--theme-text)' }}
            />
          </div>
          {categories.length > 0 && (
            <div role="group" aria-label={t('filter.label')} className="flex gap-1.5 overflow-x-auto pb-1">
              {[{ key: 'all', label: t('filter.all') }, ...categories.map((c) => ({ key: c, label: c }))].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setCategoryFilter(f.key)}
                  aria-pressed={categoryFilter === f.key}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]',
                    categoryFilter === f.key ? 'bg-[#0050b3] text-white' : '',
                  )}
                  style={categoryFilter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Episode list */}
      <section aria-labelledby="pc-episodes-heading">
        <h2
          id="pc-episodes-heading"
          className="text-lg font-semibold flex items-center gap-2 mb-3"
          style={{ color: 'var(--theme-text)' }}
        >
          <ListMusic className="h-5 w-5 text-[#0050b3]" aria-hidden="true" /> {t('list.title')}
        </h2>

        {loading ? (
          <ul className="space-y-3" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <div className="flex items-start gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)' }}>
                  <Skeleton className="w-11 h-11 rounded-full" label={t('state.loading')} />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" label={t('state.loading')} />
                    <Skeleton className="h-3 w-1/3" label={t('state.loading')} />
                    <Skeleton className="h-3 w-full" label={t('state.loading')} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : error ? (
          <Card>
            <CardContent className="py-10 text-center">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" aria-hidden="true" />
              <p className="font-medium" style={{ color: 'var(--theme-text)' }}>{t('state.error_title')}</p>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>{t('state.error_desc')}</p>
              <Button variant="outline" className="mt-4" onClick={() => void load()}>{t('state.retry')}</Button>
            </CardContent>
          </Card>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <Headphones className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
              <p className="font-medium" style={{ color: 'var(--theme-text)' }}>
                {episodes.length === 0 ? t('state.empty_title') : t('state.empty_filtered_title')}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                {episodes.length === 0 ? t('state.empty_desc') : t('state.empty_filtered_desc')}
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {filtered.map((ep) => (
              <EpisodeItem
                key={ep.id}
                episode={ep}
                isActive={ep.id === activeId}
                isFavorite={isFavorite(ep.id)}
                onPlay={handlePlay}
                onToggleFavorite={handleToggleFavorite}
                onShare={handleShare}
              />
            ))}
          </ul>
        )}
      </section>

      {/* Accessibility note (honest, no fabricated features) */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-[#0050b3] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('a11y.title')}</p>
              <p>{t('a11y.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contributor interest dialog */}
      <Dialog
        isOpen={contributorDialog.isOpen}
        onClose={contributorDialog.close}
        title={t('contributor.title')}
        description={t('contributor.desc')}
        size="md"
      >
        <div className="space-y-4">
          <Textarea
            id="pc-contributor-msg"
            label={t('contributor.message_label')}
            value={contributorMessage}
            onChange={(e) => setContributorMessage(e.target.value)}
            placeholder={t('contributor.message_placeholder')}
            rows={4}
            maxLength={800}
            helperText={t('contributor.honest_note')}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={contributorDialog.close}>{t('contributor.cancel')}</Button>
            <Button onClick={handleSubmitInterest} isLoading={submittingInterest}>
              <Mic className="h-4 w-4" aria-hidden="true" /> {t('contributor.submit')}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
