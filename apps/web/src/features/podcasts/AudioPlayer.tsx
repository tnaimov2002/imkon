/**
 * Real HTML5 <audio> player for podcast episodes.
 *
 * Honesty (IMKON canon): the player drives an actual <audio> element bound to
 * the episode's real audio_url. Seeded URLs are example.com placeholders, so
 * on a load error we surface an honest "audio is being uploaded" state and
 * never fake progress, duration, or playback.
 *
 * Accessibility:
 *  - Every control is a labelled <button> (no unlabelled icon buttons).
 *  - The seek bar is a native <input type="range"> with aria-valuetext so
 *    screen readers announce a human-readable time position.
 *  - Keyboard: Space/K toggle play, ArrowLeft/J skip back, ArrowRight/L skip
 *    forward, Home/End jump to start/end (focus on the player region).
 *  - aria-live status announces play/pause/error transitions.
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Play, Pause, SkipBack, SkipForward, AlertCircle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const SKIP_SECONDS = 15;
const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

export interface AudioPlayerProps {
  src: string;
  title: string;
  subtitle?: string | undefined;
  /** Known duration from DB; used as a fallback label before metadata loads. */
  fallbackDurationSeconds?: number | null | undefined;
  /** Called once per play start so callers can record a (best-effort) listen. */
  onPlayStart?: (() => void) | undefined;
}

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function AudioPlayer({
  src,
  title,
  subtitle,
  fallbackDurationSeconds,
  onPlayStart,
}: AudioPlayerProps) {
  const { t } = useTranslation('podcasts');
  const audioRef = useRef<HTMLAudioElement>(null);
  const playStartedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(fallbackDurationSeconds ?? 0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  // Reset state when the source episode changes.
  useEffect(() => {
    setIsPlaying(false);
    setIsReady(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(fallbackDurationSeconds ?? 0);
    playStartedRef.current = false;
  }, [src, fallbackDurationSeconds]);

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || hasError) return;
    if (el.paused) {
      const playResult = el.play();
      if (playResult && typeof playResult.then === 'function') {
        playResult.catch(() => setHasError(true));
      }
    } else {
      el.pause();
    }
  }, [hasError]);

  const skip = useCallback(
    (delta: number) => {
      const el = audioRef.current;
      if (!el || hasError || !isReady) return;
      const max = Number.isFinite(el.duration) ? el.duration : duration;
      el.currentTime = Math.min(Math.max(0, el.currentTime + delta), max || 0);
    },
    [hasError, isReady, duration],
  );

  const seekTo = useCallback(
    (value: number) => {
      const el = audioRef.current;
      if (!el || hasError || !isReady) return;
      el.currentTime = value;
      setCurrentTime(value);
    },
    [hasError, isReady],
  );

  const cycleSpeed = useCallback(() => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length] ?? 1;
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  }, [speed]);

  const handleRegionKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      // Let the range input handle its own arrow keys.
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
        case 'j':
        case 'J':
          e.preventDefault();
          skip(-SKIP_SECONDS);
          break;
        case 'ArrowRight':
        case 'l':
        case 'L':
          e.preventDefault();
          skip(SKIP_SECONDS);
          break;
        case 'Home':
          e.preventDefault();
          seekTo(0);
          break;
        case 'End':
          e.preventDefault();
          if (duration) seekTo(duration);
          break;
        default:
          break;
      }
    },
    [togglePlay, skip, seekTo, duration],
  );

  const safeDuration = duration > 0 ? duration : fallbackDurationSeconds ?? 0;
  const status = hasError
    ? t('player.status_error')
    : isPlaying
      ? t('player.status_playing')
      : t('player.status_paused');

  return (
    <div
      className="pc-player rounded-2xl p-4 border"
      style={{ borderColor: 'var(--theme-border)' }}
      role="group"
      aria-label={t('player.region_label', { title })}
      onKeyDown={handleRegionKeyDown}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
          setIsReady(true);
          e.currentTarget.playbackRate = speed;
        }}
        onCanPlay={() => setIsReady(true)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => {
          setIsPlaying(true);
          if (!playStartedRef.current) {
            playStartedRef.current = true;
            onPlayStart?.();
          }
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      >
        <track kind="captions" />
      </audio>

      {/* Title row */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--theme-surface-2)' }}
          aria-hidden="true"
        >
          <Play className="h-5 w-5" style={{ color: 'var(--theme-text-secondary)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>
            {title}
          </div>
          {subtitle && (
            <div className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {hasError ? (
        /* Honest error state — audio not playable (placeholder/unavailable). */
        <div
          className="flex items-start gap-2 rounded-xl p-3 text-sm"
          style={{ background: '#fef2f2', color: '#7f1d1d' }}
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('player.audio_unavailable')}</span>
        </div>
      ) : (
        <>
          {/* Seek bar — native range for full keyboard + SR support */}
          <div className="flex items-center gap-2 mb-3">
            <span
              className="text-xs font-mono tabular-nums w-10 text-right"
              style={{ color: 'var(--theme-text-muted)' }}
              aria-hidden="true"
            >
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              className="pc-seek flex-1"
              min={0}
              max={safeDuration || 0}
              step={1}
              value={Math.min(currentTime, safeDuration || 0)}
              disabled={!isReady || !safeDuration}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={t('player.seek_label')}
              aria-valuetext={t('player.seek_valuetext', {
                current: formatTime(currentTime),
                total: formatTime(safeDuration),
              })}
            />
            <span
              className="text-xs font-mono tabular-nums w-10"
              style={{ color: 'var(--theme-text-muted)' }}
              aria-hidden="true"
            >
              {formatTime(safeDuration)}
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skip(-SKIP_SECONDS)}
              disabled={!isReady}
              aria-label={t('player.skip_back', { seconds: SKIP_SECONDS })}
            >
              <SkipBack aria-hidden="true" />
            </Button>

            <button
              type="button"
              onClick={togglePlay}
              className={cn(
                'w-14 h-14 rounded-full bg-[#0050b3] text-white flex items-center justify-center shadow-lg',
                'hover:bg-[#003d80] active:bg-[#002d60] transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#ff6b00]',
              )}
              aria-label={isPlaying ? t('player.pause') : t('player.play')}
              aria-pressed={isPlaying}
            >
              {!isReady && !isPlaying ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Play className="h-6 w-6 ml-0.5" aria-hidden="true" />
              )}
            </button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => skip(SKIP_SECONDS)}
              disabled={!isReady}
              aria-label={t('player.skip_forward', { seconds: SKIP_SECONDS })}
            >
              <SkipForward aria-hidden="true" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={cycleSpeed}
              className="font-bold tabular-nums"
              aria-label={t('player.speed_label', { speed })}
            >
              {speed}x
            </Button>
          </div>
        </>
      )}

      {/* Screen-reader status (also helps low-vision users) */}
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
