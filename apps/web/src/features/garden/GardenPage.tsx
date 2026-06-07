/**
 * IMKON Bogʻi — wellness garden.
 *
 * Honest, functional implementation:
 *  - Mood selection writes a REAL row to mh_mood_entries (the page's genuine
 *    therapeutic value), with loading + toast feedback.
 *  - Sensory mode persists to REAL accessibility prefs via
 *    save_my_accessibility_prefs (mapped to existing columns) and is reflected
 *    on load via get_my_accessibility_prefs.
 *  - The meditation player is a real, playable guided-breathing timer
 *    (MeditationPlayer / useBreathingSession) — no fake audio progress.
 *  - Personal garden progress is EARNED from completed sessions and persisted in
 *    localStorage (no garden table exists yet — see shared-requests-garden.md);
 *    the UI states this device-only scope and starts empty for new users.
 *  - Group sessions show an honest "launching soon" state with a notify-me
 *    interest signal written to notifications (no fabricated sessions/people).
 *  - Environments / meditations are static design catalog content, labelled
 *    honestly; "Boshlash" / "Start" begin a real session.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Accessibility, Bell, Brain, Flower2, Headphones, Heart, Info,
  Leaf, Loader2, Mountain, Play, Settings, Sprout, Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/AuthProvider';
import { useReducedMotion } from '@/features/themes/useReducedMotion';
import {
  ENVIRONMENTS, GROUP_SESSION_THEMES, MEDITATIONS, MOODS, SENSORY_MODES,
  type EnvCategory, type GardenEnvironment, type GardenMeditation, type SensoryModeKey,
} from './gardenContent';
import {
  insertGardenMood, logGardenSession, loadSensoryMode, requestGroupInterest,
  saveSensoryMode,
} from './gardenApi';
import {
  EMPTY_PROGRESS, loadProgress, recordCompletedSession, type GardenProgress,
} from './gardenProgress';
import { MeditationPlayer } from './MeditationPlayer';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/* ── Mood Tracker (real mh_mood_entries write) ── */

function MoodTracker() {
  const { t } = useTranslation('garden');
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const handleMood = useCallback(async (value: number, emoji: string) => {
    setSelectedMood(value);
    if (!user?.id) {
      toast.error(t('mood.loginRequired'));
      return;
    }
    setSaveState('saving');
    const { ok, error } = await insertGardenMood({
      user_id: user.id,
      mood_score: value, // 1..5 within the 1..7 DB CHECK
      mood_emoji: emoji,
    });
    if (ok) {
      setSaveState('saved');
      toast.success(t('mood.saved'));
    } else {
      setSaveState('error');
      toast.error(error ?? t('mood.saveError'));
    }
  }, [user?.id, t]);

  return (
    <div className="rounded-2xl p-4 border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <h2 className="font-medium text-sm mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
        <Heart className="h-4 w-4 text-rose-500" aria-hidden="true" /> {t('mood.prompt')}
      </h2>
      <div className="flex items-center justify-between" role="radiogroup" aria-label={t('mood.groupLabel')}>
        {MOODS.map((m) => {
          const selected = selectedMood === m.value;
          const label = t(`mood.labels.${m.value}`);
          return (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={label}
              onClick={() => void handleMood(m.value, m.emoji)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px]',
                selected ? 'bg-emerald-100 ring-2 ring-emerald-500' : 'hover:bg-gray-50',
              )}
            >
              <span className="text-2xl" aria-hidden="true">{m.emoji}</span>
              <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{label}</span>
            </button>
          );
        })}
      </div>
      <div role="status" aria-live="polite" className="text-xs mt-2 flex items-center gap-1.5 min-h-[1.1rem]" style={{ color: saveState === 'error' ? '#991b1b' : 'var(--theme-text-muted)' }}>
        {saveState === 'saving' && (<><Loader2 className="h-3 w-3 motion-safe:animate-spin" aria-hidden="true" /> {t('mood.saving')}</>)}
        {saveState === 'saved' && <span>{t('mood.saved')}</span>}
        {saveState === 'error' && <span>{t('mood.saveError')}</span>}
      </div>
    </div>
  );
}

/* ── Environment Card ── */

function EnvironmentCard({ env, selected, onSelect }: { env: GardenEnvironment; selected: boolean; onSelect: () => void }) {
  const { t } = useTranslation('garden');
  const textColor = env.darkSurface ? '#f8fafc' : 'var(--theme-text)';
  const subColor = env.darkSurface ? '#cbd5e1' : 'var(--theme-text-secondary)';
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'p-4 rounded-2xl border text-left transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]',
        selected ? 'ring-2 ring-emerald-500' : '',
      )}
      style={{ borderColor: 'var(--theme-border)', background: `linear-gradient(135deg, ${env.colors[0]}, ${env.colors[1]})` }}
    >
      <span className="text-3xl inline-block" aria-hidden="true">{env.emoji}</span>
      <h3 className="font-semibold text-sm mt-2" style={{ color: textColor }}>
        {t(`environments.items.${env.i18nKey}.name`)}
      </h3>
      <p className="text-xs mt-1" style={{ color: subColor }}>
        {t(`environments.items.${env.i18nKey}.desc`)}
      </p>
      <div className="flex items-center gap-2 mt-2">
        <Badge variant="info" size="sm">{t(`environments.moods.${env.mood}`)}</Badge>
        {selected && <span className="text-xs font-medium" style={{ color: textColor }}>{t('environments.selected')}</span>}
      </div>
    </button>
  );
}

/* ── Personal Garden (real, earned, device-local progress) ── */

function PersonalGarden({ progress, loading }: { progress: GardenProgress; loading: boolean }) {
  const { t, i18n } = useTranslation('garden');
  const dateFmt = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Leaf className="h-5 w-5 text-emerald-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('garden.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('garden.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid grid-cols-3 gap-2 mb-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="p-3 rounded-xl h-16 animate-pulse" style={{ background: 'var(--theme-surface-2)' }} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { value: progress.plants.length, label: t('garden.stats.plants'), emoji: '🌱' },
              { value: t('garden.stats.hoursValue', { hours: Math.floor(progress.totalMinutes / 60) }), label: t('garden.stats.meditation'), emoji: '🧘' },
              { value: t('garden.stats.daysValue', { days: progress.streak }), label: t('garden.stats.streak'), emoji: '🔥' },
            ].map((s, i) => (
              <div key={i} className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
                <span className="text-lg" aria-hidden="true">{s.emoji}</span>
                <div className="font-bold text-sm" style={{ color: 'var(--theme-text)' }}>{s.value}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <h3 className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--theme-text-muted)' }}>{t('garden.planted')}</h3>
        {!loading && progress.plants.length === 0 ? (
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <Sprout className="h-6 w-6 mx-auto text-emerald-500 mb-1" aria-hidden="true" />
            <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('garden.empty')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {progress.plants.slice(0, 8).map((p) => (
              <div key={p.id} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl" aria-hidden="true">{p.emoji}</span>
                <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{t(`plants.species.${p.speciesKey}`)}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`plants.source.${p.sourceKey}`)}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{dateFmt.format(new Date(p.grownAt))}</div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs mt-3 flex items-start gap-1.5" style={{ color: 'var(--theme-text-muted)' }}>
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          {t('garden.localOnlyNote')}
        </p>
      </CardContent>
    </Card>
  );
}

/* ── Group Sessions (honest "launching soon" + notify-me) ── */

function GroupSessions() {
  const { t } = useTranslation('garden');
  const { user } = useAuth();
  const [notified, setNotified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleNotify = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('group.loginRequired'));
      return;
    }
    setSubmitting(true);
    const { ok, error } = await requestGroupInterest(
      user.id,
      t('group.notifyTitle'),
      t('group.notifyBody'),
    );
    setSubmitting(false);
    if (ok) {
      setNotified(true);
      toast.success(t('group.notified'));
    } else {
      toast.error(error ?? t('group.notifyError'));
    }
  }, [user?.id, t]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><Users className="h-5 w-5 text-purple-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('group.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('group.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="p-3 rounded-xl border mb-3 flex items-start gap-2" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}>
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-purple-600" aria-hidden="true" />
          <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{t('group.comingSoon')}</p>
        </div>

        <h3 className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--theme-text-muted)' }}>{t('group.plannedHeading')}</h3>
        <ul className="space-y-2 mb-3">
          {GROUP_SESSION_THEMES.map((g) => (
            <li key={g.key} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl" aria-hidden="true">{g.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`group.themes.${g.key}.title`)}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`group.themes.${g.key}.time`)}</div>
              </div>
              <Badge variant="warning" size="sm">{t('group.soon')}</Badge>
            </li>
          ))}
        </ul>

        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => void handleNotify()}
          isLoading={submitting}
          disabled={notified}
        >
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          {notified ? t('group.notifiedShort') : t('group.notifyMe')}
        </Button>
      </CardContent>
    </Card>
  );
}

/* ── Sensory Settings (real accessibility-pref persistence) ── */

function SensorySettings() {
  const { t } = useTranslation('garden');
  const { user } = useAuth();
  const [activeMode, setActiveMode] = useState<SensoryModeKey>('default');
  const [loading, setLoading] = useState(true);
  const [savingMode, setSavingMode] = useState<SensoryModeKey | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mode = await loadSensoryMode();
      if (!cancelled) {
        setActiveMode(mode ?? 'default');
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleSelect = useCallback(async (mode: SensoryModeKey) => {
    const previous = activeMode;
    setActiveMode(mode);
    if (!user?.id) {
      toast.error(t('sensory.loginRequired'));
      setActiveMode(previous);
      return;
    }
    setSavingMode(mode);
    const { ok, error } = await saveSensoryMode(mode);
    setSavingMode(null);
    if (ok) {
      toast.success(t('sensory.saved'));
    } else {
      setActiveMode(previous);
      toast.error(error ?? t('sensory.saveError'));
    }
  }, [activeMode, user?.id, t]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Settings className="h-5 w-5 text-blue-600" aria-hidden="true" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('sensory.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('sensory.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label={t('sensory.groupLabel')}>
          {SENSORY_MODES.map((m) => {
            const selected = activeMode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={loading || savingMode !== null}
                onClick={() => void handleSelect(m.key)}
                className={cn(
                  'p-3 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px] disabled:opacity-60',
                  selected ? 'ring-2 ring-emerald-500 border-emerald-300' : '',
                )}
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg" aria-hidden="true">{m.icon}</span>
                  {savingMode === m.key && <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin text-emerald-600" aria-hidden="true" />}
                </div>
                <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{t(`sensory.modes.${m.key}.label`)}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`sensory.modes.${m.key}.desc`)}</div>
              </button>
            );
          })}
        </div>
        <p className="text-xs mt-3 flex items-start gap-1.5" style={{ color: 'var(--theme-text-muted)' }}>
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          {t('sensory.appliesNote')}
        </p>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */

const ENV_FILTERS: { key: 'all' | EnvCategory }[] = [
  { key: 'all' }, { key: 'uzbek' }, { key: 'nature' }, { key: 'abstract' },
];

export function GardenPage() {
  const { t } = useTranslation('garden');
  const { user } = useAuth();
  useReducedMotion(); // ensures motion preference changes re-render descendants

  const [selectedEnvironment, setSelectedEnvironment] = useState<GardenEnvironment | null>(null);
  const [selectedMeditation, setSelectedMeditation] = useState<GardenMeditation | null>(null);
  const [envFilter, setEnvFilter] = useState<'all' | EnvCategory>('all');
  const [progress, setProgress] = useState<GardenProgress>(EMPTY_PROGRESS);
  const [progressLoading, setProgressLoading] = useState(true);

  const playerRef = useRef<HTMLDivElement | null>(null);
  const libraryRef = useRef<HTMLDivElement | null>(null);

  // Load device-local progress for the signed-in user.
  useEffect(() => {
    if (!user?.id) {
      setProgress(EMPTY_PROGRESS);
      setProgressLoading(false);
      return;
    }
    setProgress(loadProgress(user.id));
    setProgressLoading(false);
  }, [user?.id]);

  const filteredEnvs = envFilter === 'all'
    ? ENVIRONMENTS
    : ENVIRONMENTS.filter((e) => e.category === envFilter);

  const startSession = useCallback((meditation: GardenMeditation) => {
    setSelectedMeditation(meditation);
    // scroll the player into view so "Start" has a visible, real effect
    requestAnimationFrame(() => playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }, []);

  const handleStart = useCallback(() => {
    startSession(MEDITATIONS[0]!);
  }, [startSession]);

  const handleOpenLibrary = useCallback(() => {
    libraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSessionComplete = useCallback(() => {
    if (!selectedMeditation) return;
    if (!user?.id) {
      toast.info(t('session.completeNoSave'));
      return;
    }
    const next = recordCompletedSession(user.id, {
      minutes: Math.round(selectedMeditation.duration / 60),
      sourceKey: 'meditation',
    });
    setProgress(next);
    void logGardenSession(user.id, `meditation:${selectedMeditation.id}`);
    toast.success(t('session.plantGrown'));
  }, [selectedMeditation, user?.id, t]);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Flower2 className="h-6 w-6 text-emerald-300" aria-hidden="true" />
          <Badge variant="success" size="sm" className="bg-emerald-400/20 text-emerald-100 border border-emerald-300/40">{t('hero.badge')}</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-emerald-100 max-w-2xl text-sm">{t('hero.subtitle')}</p>
        <div className="flex flex-wrap gap-3 mt-4">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={handleStart}>
            <Play className="h-4 w-4" aria-hidden="true" /> {t('hero.start')}
          </Button>
          <Button variant="outline" className="border-emerald-300/50 text-emerald-100 hover:bg-emerald-400/10" onClick={handleOpenLibrary}>
            <Headphones className="h-4 w-4" aria-hidden="true" /> {t('hero.meditation')}
          </Button>
        </div>
      </div>

      {/* Mood Tracker */}
      <MoodTracker />

      {/* Now Playing — real breathing session */}
      <div ref={playerRef}>
        {selectedMeditation && (
          <MeditationPlayer
            key={selectedMeditation.id}
            meditation={selectedMeditation}
            onComplete={handleSessionComplete}
          />
        )}
      </div>

      {/* Environments */}
      <div>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Mountain className="h-5 w-5 text-emerald-600" aria-hidden="true" /> {t('environments.title')}
          </h2>
          <div className="flex gap-1" role="group" aria-label={t('environments.filterLabel')}>
            {ENV_FILTERS.map((f) => {
              const active = envFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEnvFilter(f.key)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium min-h-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                    active ? 'bg-emerald-600 text-white' : '',
                  )}
                  style={!active ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}
                >
                  {t(`environments.filters.${f.key}`)}
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{t('environments.note')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredEnvs.map((env) => (
            <EnvironmentCard
              key={env.id}
              env={env}
              selected={selectedEnvironment?.id === env.id}
              onSelect={() => setSelectedEnvironment(env)}
            />
          ))}
        </div>
      </div>

      {/* Meditation Library */}
      <div ref={libraryRef}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-50"><Brain className="h-5 w-5 text-indigo-600" aria-hidden="true" /></div>
              <div>
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('library.title')}</h2>
                <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('library.subtitle')}</p>
              </div>
              <Badge variant="info" size="sm" className="ml-auto">{t('library.count', { count: MEDITATIONS.length })}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {MEDITATIONS.map((m) => {
                const selected = selectedMeditation?.id === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => startSession(m)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]',
                        selected ? 'ring-2 ring-emerald-500 border-emerald-300' : '',
                      )}
                      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                    >
                      <span className="text-xl" aria-hidden="true">{m.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`meditations.items.${m.i18nKey}.title`)}</div>
                        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`meditations.items.${m.i18nKey}.desc`)}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>{t('common.minShort', { min: Math.floor(m.duration / 60) })}</div>
                        <Badge variant={m.level === 'beginner' ? 'success' : 'info'} size="sm">
                          {t(`library.levels.${m.level}`)}
                        </Badge>
                      </div>
                      <Play className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Personal Garden + Group */}
      <div className="grid lg:grid-cols-2 gap-6">
        <PersonalGarden progress={progress} loading={progressLoading} />
        <GroupSessions />
      </div>

      {/* Sensory Settings */}
      <SensorySettings />

      {/* Accessibility blurb */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Accessibility className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>{t('a11y.title')}</p>
              <p>{t('a11y.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
