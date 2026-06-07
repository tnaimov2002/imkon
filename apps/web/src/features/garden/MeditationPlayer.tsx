/**
 * Real, playable guided-breathing meditation player.
 *
 * Backed by useBreathingSession: play/pause/skip/restart are functional, the
 * progress bar reflects real elapsed time, and an aria-live region announces the
 * current breathing phase + countdown for screen-reader users. Narrated audio
 * tracks are not yet recorded — this is honestly presented as a guided breathing
 * timer, which is a genuinely complete experience without audio files.
 */

import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import type { GardenMeditation } from './gardenContent';
import { useBreathingSession, type BreathPhase } from './useBreathingSession';
import { useReducedMotion } from '@/features/themes/useReducedMotion';

interface MeditationPlayerProps {
  meditation: GardenMeditation;
  onComplete: () => void;
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const PHASE_COLOR: Record<BreathPhase, string> = {
  inhale: '#10b981',
  hold: '#0ea5e9',
  exhale: '#6366f1',
  rest: '#94a3b8',
};

export function MeditationPlayer({ meditation, onComplete }: MeditationPlayerProps) {
  const { t } = useTranslation('garden');
  const reducedMotion = useReducedMotion();

  const session = useBreathingSession({
    durationSeconds: meditation.duration,
    onComplete,
    initialMuted: false,
  });

  const title = t(`meditations.items.${meditation.i18nKey}.title`);
  const phaseLabel = t(`player.phases.${session.phase}`);
  const remaining = Math.max(0, session.total - session.elapsed);

  // The breathing orb pulses between phases. Under reduced motion we keep it
  // static and rely on the text/aria-live announcement instead.
  const orbScale = (() => {
    if (reducedMotion) return 1;
    if (session.phase === 'inhale') return 1.25;
    if (session.phase === 'exhale') return 0.85;
    return 1;
  })();

  return (
    <div
      className="rounded-2xl p-4 border"
      style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #f0fdf4, #ecfeff)' }}
    >
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl" aria-hidden="true">{meditation.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{title}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('player.guidedTimer')} · {Math.floor(meditation.duration / 60)} {t('common.min')}
          </div>
        </div>
        <button
          type="button"
          onClick={session.toggleMute}
          aria-pressed={session.muted}
          aria-label={session.muted ? t('player.unmute') : t('player.mute')}
          className="p-2 rounded-lg hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          {session.muted
            ? <VolumeX className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} aria-hidden="true" />
            : <Volume2 className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />}
        </button>
      </div>

      {/* Breathing orb + live phase announcement */}
      <div className="flex flex-col items-center justify-center py-3" aria-hidden="true">
        <div
          className={cn('rounded-full flex items-center justify-center text-white text-sm font-medium', reducedMotion ? '' : 'transition-transform duration-1000 ease-in-out')}
          style={{
            width: 84,
            height: 84,
            transform: `scale(${orbScale})`,
            background: PHASE_COLOR[session.phase],
          }}
        >
          {session.isComplete ? t('player.done') : session.phaseRemaining}
        </div>
      </div>
      <p role="status" aria-live="polite" className="text-center text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
        {session.isComplete
          ? t('player.completeAnnounce')
          : session.isPlaying
            ? t('player.phaseAnnounce', { phase: phaseLabel, seconds: session.phaseRemaining })
            : t('player.paused')}
      </p>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs tabular-nums" style={{ color: 'var(--theme-text-muted)' }}>{formatClock(session.elapsed)}</span>
        <div
          className="flex-1 h-1.5 bg-white/60 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={session.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('player.progressLabel')}
        >
          <div
            className={cn('h-full bg-emerald-500 rounded-full', reducedMotion ? '' : 'transition-all')}
            style={{ width: `${session.progress}%` }}
          />
        </div>
        <span className="text-xs tabular-nums" style={{ color: 'var(--theme-text-muted)' }}>-{formatClock(remaining)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={session.restart}
          aria-label={t('player.restart')}
          className="p-2 rounded-full hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <RotateCcw className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={session.toggle}
          disabled={session.isComplete}
          aria-label={session.isPlaying ? t('player.pause') : t('player.play')}
          className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00] disabled:opacity-50"
        >
          {session.isPlaying
            ? <Pause className="h-5 w-5" aria-hidden="true" />
            : <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={session.skipPhase}
          disabled={session.isComplete}
          aria-label={t('player.skipPhase')}
          className="p-2 rounded-full hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px] flex items-center justify-center disabled:opacity-50"
        >
          <SkipForward className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
