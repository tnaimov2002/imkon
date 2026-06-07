/**
 * GamingPage — IMKON adaptive gaming platform.
 *
 * Real data only. The catalogue is read from public.games (4 seeded accessible
 * games; every seeded url is NULL → honest "launching soon"). Launching a
 * playable game records a real public.game_sessions row and opens the external
 * link. Per-user stats derive from the user's own game_sessions (honest zeros
 * when none exist). The input-method preference persists through the shared
 * accessibility hook (preferred_input_method). Tournaments have no backing table,
 * so an honest "no tournaments scheduled" empty state is shown.
 *
 * Accessibility: visible text a11y badges (not title-only), aria-pressed on
 * filters, theme tokens (incl. high-contrast), skeleton/error/empty states, and
 * reduced-motion respect via the platform theme tokens.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Gamepad2, Trophy, Play, Settings, Sparkles, Accessibility,
  ExternalLink, RefreshCw, AlertCircle, Award, Save,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthProvider';
import { useAccessibility, type AccessibilityPreferences } from '@/hooks/useAccessibility';
import {
  listGames, listMySessions, recordSession, computeStats,
  type GameRow, type GamingStats,
} from './gamingApi';
import { localized } from './localized';
import { categoryKey, featureKey, distinctCategories } from './labels';

/* ── Input methods offered by the shared accessibility preference ── */
const INPUT_METHODS: ReadonlyArray<{
  value: AccessibilityPreferences['preferred_input_method'];
  emoji: string;
}> = [
  { value: 'keyboard', emoji: '⌨️' },
  { value: 'voice', emoji: '🎤' },
  { value: 'switch', emoji: '🔘' },
  { value: 'eye_tracking', emoji: '👁️' },
  { value: 'sign_language', emoji: '🤟' },
];

/* ── Game card ── */
interface GameCardProps {
  game: GameRow;
  lang: string;
  launching: boolean;
  onPlay: (game: GameRow) => void;
}

function GameCard({ game, lang, launching, onPlay }: GameCardProps) {
  const { t } = useTranslation('gaming');
  const name = localized(game.name, lang, game.slug);
  const desc = localized(game.description, lang, '');
  const features = game.accessibility_features ?? [];
  const playable = Boolean(game.url);

  return (
    <div
      className="rounded-2xl border overflow-hidden flex flex-col"
      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
    >
      <div
        className="h-28 flex items-center justify-center text-5xl"
        style={{ background: 'var(--theme-surface-2)' }}
        aria-hidden="true"
      >
        <Gamepad2 className="h-10 w-10" style={{ color: 'var(--theme-text-muted)' }} />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{name}</h3>
          <Badge variant="default" size="sm">{t(categoryKey(game.category), { defaultValue: game.category })}</Badge>
        </div>
        {desc && <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{desc}</p>}

        {/* Visible text accessibility badges (not title-only) */}
        {features.length > 0 && (
          <ul className="flex flex-wrap gap-1 mb-3" aria-label={t('a11yFeaturesLabel')}>
            {features.map((f) => (
              <li key={f}>
                <Badge variant="info" size="sm">
                  {t(featureKey(f), { defaultValue: f })}
                </Badge>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto">
          {playable ? (
            <Button
              className="w-full"
              isLoading={launching}
              onClick={() => onPlay(game)}
            >
              <Play className="h-4 w-4" aria-hidden="true" /> {t('play')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <div
              className="w-full text-center text-xs font-medium rounded-lg py-2.5 px-3"
              style={{ background: 'var(--theme-surface-2)', color: 'var(--theme-text-secondary)' }}
              role="status"
            >
              ⏳ {t('launchingSoon')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Main page ── */
export function GamingPage() {
  const { t, i18n } = useTranslation('gaming');
  const lang = i18n.language;
  const { user } = useAuth();
  const { prefs, updatePref, saveToDatabase, saveStatus } = useAccessibility();

  const [games, setGames] = useState<GameRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<GamingStats>({ gamesPlayed: 0, minutesPlayed: 0, distinctGames: 0, bestScore: null });
  const [genreFilter, setGenreFilter] = useState('all');
  const [launchingId, setLaunchingId] = useState<string | null>(null);

  const loadGames = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await listGames();
    if (res.error) {
      setError(res.error);
      setGames([]);
    } else {
      setGames(res.data);
    }
    setLoading(false);
  }, []);

  const loadStats = useCallback(async () => {
    if (!user?.id) {
      setStats({ gamesPlayed: 0, minutesPlayed: 0, distinctGames: 0, bestScore: null });
      return;
    }
    const res = await listMySessions();
    if (!res.error) {
      setStats(computeStats(res.data));
    }
  }, [user?.id]);

  useEffect(() => { void loadGames(); }, [loadGames]);
  useEffect(() => { void loadStats(); }, [loadStats]);

  const categories = useMemo(
    () => distinctCategories(games.map((g) => g.category)),
    [games],
  );

  const filteredGames = useMemo(
    () => (genreFilter === 'all' ? games : games.filter((g) => g.category === genreFilter)),
    [games, genreFilter],
  );

  const handlePlay = useCallback(async (game: GameRow) => {
    if (!game.url) return;
    if (!user?.id) {
      toast.error(t('toast.signInRequired'));
      return;
    }
    setLaunchingId(game.id);
    const res = await recordSession({ userId: user.id, gameId: game.id });
    setLaunchingId(null);
    if (res.error) {
      toast.error(t('toast.launchFailed'));
      return;
    }
    // Open the real external game in a new, isolated tab.
    window.open(game.url, '_blank', 'noopener,noreferrer');
    toast.success(t('toast.launched', { name: localized(game.name, lang, game.slug) }));
    void loadStats();
  }, [user?.id, t, lang, loadStats]);

  const handleSaveInput = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('toast.signInRequired'));
      return;
    }
    await saveToDatabase();
  }, [user?.id, saveToDatabase, t]);

  const statCards = [
    { value: String(stats.gamesPlayed), label: t('stats.gamesPlayed'), icon: '🎮' },
    { value: `${stats.minutesPlayed}`, label: t('stats.minutesPlayed'), icon: '⏱️' },
    { value: String(stats.distinctGames), label: t('stats.distinctGames'), icon: '🎯' },
    { value: stats.bestScore === null ? '—' : String(stats.bestScore), label: t('stats.bestScore'), icon: '🏆' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 40%, #7c3aed 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Gamepad2 className="h-6 w-6 text-purple-200" aria-hidden="true" />
          <Badge variant="info" size="sm" className="bg-purple-400/20 text-purple-100 border border-purple-300/40">{t('badge')}</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-purple-100 max-w-2xl text-sm">{t('hero.subtitle')}</p>
      </div>

      {/* Gamer stats (real, honest zeros) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
              <Award className="h-5 w-5 text-indigo-500" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('stats.title')}</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {user?.id ? t('stats.subtitle') : t('stats.signedOut')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {statCards.map((s) => (
              <div key={s.label} className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
                <span className="text-lg" aria-hidden="true">{s.icon}</span>
                <div className="font-bold text-lg" style={{ color: 'var(--theme-text)' }}>{s.value}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Input-method preference (persisted via save_my_accessibility_prefs) */}
      <div>
        <h2 className="text-lg font-semibold mb-1 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Settings className="h-5 w-5 text-purple-500" aria-hidden="true" /> {t('input.title')}
        </h2>
        <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>{t('input.subtitle')}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('input.title')}>
          {INPUT_METHODS.map((m) => {
            const selected = prefs.preferred_input_method === m.value;
            return (
              <button
                key={m.value}
                type="button"
                aria-pressed={selected}
                onClick={() => updatePref('preferred_input_method', m.value)}
                className={cn(
                  'px-3 py-2 rounded-xl border text-sm font-medium min-h-[44px] inline-flex items-center gap-2',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7c3aed]',
                )}
                style={
                  selected
                    ? { background: '#7c3aed', color: '#ffffff', borderColor: '#7c3aed' }
                    : { background: 'var(--theme-surface)', color: 'var(--theme-text)', borderColor: 'var(--theme-border)' }
                }
              >
                <span aria-hidden="true">{m.emoji}</span> {t(`input.methods.${m.value}`)}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleSaveInput} isLoading={saveStatus === 'saving'}>
            <Save className="h-4 w-4" aria-hidden="true" /> {t('input.save')}
          </Button>
          <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }} role="status" aria-live="polite">
            {saveStatus === 'saved' && t('input.saved')}
            {saveStatus === 'error' && t('input.saveError')}
            {!user?.id && t('input.signedOutNote')}
          </span>
        </div>
      </div>

      {/* Game catalogue */}
      <div>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Sparkles className="h-5 w-5 text-amber-500" aria-hidden="true" /> {t('catalog.title')}
          </h2>
          {!loading && !error && games.length > 0 && (
            <div className="flex gap-1 flex-wrap" role="group" aria-label={t('catalog.filterLabel')}>
              <button
                type="button"
                aria-pressed={genreFilter === 'all'}
                onClick={() => setGenreFilter('all')}
                className="px-3 py-1.5 rounded-full text-xs font-medium min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
                style={genreFilter === 'all'
                  ? { background: '#7c3aed', color: '#fff' }
                  : { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' }}
              >
                {t('catalog.all')}
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={genreFilter === c}
                  onClick={() => setGenreFilter(c)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
                  style={genreFilter === c
                    ? { background: '#7c3aed', color: '#fff' }
                    : { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' }}
                >
                  {t(categoryKey(c), { defaultValue: c })}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--theme-border)' }}>
                <Skeleton className="h-28 w-full rounded-none" label={t('states.loading')} />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-9 w-full rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            className="rounded-2xl border p-6 text-center"
            style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            role="alert"
          >
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" aria-hidden="true" />
            <p className="font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>{t('states.errorTitle')}</p>
            <p className="text-sm mb-4" style={{ color: 'var(--theme-text-muted)' }}>{error}</p>
            <Button variant="outline" size="sm" onClick={() => void loadGames()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> {t('states.retry')}
            </Button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && games.length === 0 && (
          <div
            className="rounded-2xl border p-8 text-center"
            style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
          >
            <Gamepad2 className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
            <p className="font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>{t('states.emptyTitle')}</p>
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{t('states.empty')}</p>
          </div>
        )}

        {/* Grid */}
        {!loading && !error && filteredGames.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGames.map((g) => (
              <GameCard
                key={g.id}
                game={g}
                lang={lang}
                launching={launchingId === g.id}
                onPlay={handlePlay}
              />
            ))}
          </div>
        )}

        {/* Filter produced no rows */}
        {!loading && !error && games.length > 0 && filteredGames.length === 0 && (
          <p className="text-sm text-center py-6" style={{ color: 'var(--theme-text-muted)' }}>
            {t('states.emptyFilter')}
          </p>
        )}
      </div>

      {/* Tournaments — honest empty state (no backing table) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
              <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('tournaments.title')}</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('tournaments.subtitle')}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Trophy className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
            <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('tournaments.emptyTitle')}</p>
            <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>{t('tournaments.empty')}</p>
          </div>
        </CardContent>
      </Card>

      {/* Accessibility notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Accessibility className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('notice.title')}</p>
              <p>{t('notice.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
