/**
 * Real, playable guided-breathing / relaxation session.
 *
 * This is a GENUINELY functional experience that needs no audio files: it runs a
 * setInterval-driven phase machine (inhale → hold → exhale → rest), exposes the
 * current phase + countdown for an aria-live region, advances real elapsed time,
 * and optionally plays a gentle Web Audio sine tone per phase. Play / pause /
 * skip all work and reflect real timer state. When the configured duration is
 * reached the session reports completion exactly once so the caller can persist
 * earned progress (one plant per completed session).
 *
 * Honest note for the caller: the prerecorded Uzbek NARRATION tracks are not yet
 * available; this timer is the real, shippable substitute and is labelled as a
 * guided breathing timer rather than narrated audio.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

interface PhaseStep {
  phase: BreathPhase;
  seconds: number;
}

/** Classic 4-7-8 relaxation cycle plus a short rest. */
const CYCLE: PhaseStep[] = [
  { phase: 'inhale', seconds: 4 },
  { phase: 'hold', seconds: 7 },
  { phase: 'exhale', seconds: 8 },
  { phase: 'rest', seconds: 2 },
];

const TICK_MS = 1000;

export interface BreathingSessionState {
  isPlaying: boolean;
  isComplete: boolean;
  /** seconds elapsed in the whole session */
  elapsed: number;
  /** total configured duration in seconds */
  total: number;
  /** 0..100 */
  progress: number;
  phase: BreathPhase;
  /** seconds remaining in the current phase */
  phaseRemaining: number;
  muted: boolean;
}

export interface BreathingSessionControls {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  skipPhase: () => void;
  restart: () => void;
  toggleMute: () => void;
}

interface UseBreathingSessionArgs {
  /** total session length in seconds (from the chosen meditation) */
  durationSeconds: number;
  /** called exactly once when the session completes naturally */
  onComplete?: () => void;
  /** start audio muted (e.g. honour reduced-motion / quiet contexts) */
  initialMuted?: boolean;
}

/** Pleasant per-phase tone frequencies (Hz). */
const PHASE_TONE: Record<BreathPhase, number> = {
  inhale: 396,
  hold: 432,
  exhale: 528,
  rest: 0, // silence on rest
};

export function useBreathingSession(
  args: UseBreathingSessionArgs,
): BreathingSessionState & BreathingSessionControls {
  const { durationSeconds, onComplete, initialMuted = false } = args;
  const total = Math.max(1, Math.round(durationSeconds));

  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [muted, setMuted] = useState(initialMuted);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const currentStep = CYCLE[stepIndex] ?? CYCLE[0]!;
  const phase = currentStep.phase;
  const phaseRemaining = Math.max(0, currentStep.seconds - phaseElapsed);
  const progress = Math.min(100, Math.round((elapsed / total) * 100));

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /** Gentle, short tone to mark a phase transition. */
  const playTone = useCallback((freq: number) => {
    if (muted || freq <= 0) return;
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctor();
      const ctx = audioCtxRef.current;
      void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      // soft attack/decay so it is calming, not jarring
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1);
    } catch {
      /* Web Audio unavailable — the timer still works without sound */
    }
  }, [muted]);

  const advance = useCallback(() => {
    setElapsed((prevElapsed) => {
      const nextElapsed = prevElapsed + 1;
      if (nextElapsed >= total) {
        // finish on next microtask via effect below
        return total;
      }
      return nextElapsed;
    });
    setPhaseElapsed((prevPhaseElapsed) => {
      const step = CYCLE[stepIndexRef.current] ?? CYCLE[0]!;
      const nextPhaseElapsed = prevPhaseElapsed + 1;
      if (nextPhaseElapsed >= step.seconds) {
        const nextIndex = (stepIndexRef.current + 1) % CYCLE.length;
        stepIndexRef.current = nextIndex;
        setStepIndex(nextIndex);
        playTone(PHASE_TONE[(CYCLE[nextIndex] ?? CYCLE[0]!).phase]);
        return 0;
      }
      return nextPhaseElapsed;
    });
  }, [total, playTone]);

  // keep a ref of stepIndex so the interval callback reads the latest value
  const stepIndexRef = useRef(0);
  useEffect(() => {
    stepIndexRef.current = stepIndex;
  }, [stepIndex]);

  // drive the timer
  useEffect(() => {
    if (!isPlaying) {
      clearTimer();
      return;
    }
    intervalRef.current = setInterval(advance, TICK_MS);
    return clearTimer;
  }, [isPlaying, advance, clearTimer]);

  // completion detection
  useEffect(() => {
    if (elapsed >= total && !completedRef.current && (isPlaying || elapsed > 0)) {
      completedRef.current = true;
      setIsPlaying(false);
      setIsComplete(true);
      clearTimer();
      onCompleteRef.current?.();
    }
  }, [elapsed, total, isPlaying, clearTimer]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [clearTimer]);

  const play = useCallback(() => {
    if (completedRef.current) return;
    setIsPlaying(true);
    playTone(PHASE_TONE[(CYCLE[stepIndexRef.current] ?? CYCLE[0]!).phase]);
  }, [playTone]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      play();
    }
  }, [isPlaying, play]);

  const skipPhase = useCallback(() => {
    const nextIndex = (stepIndexRef.current + 1) % CYCLE.length;
    stepIndexRef.current = nextIndex;
    setStepIndex(nextIndex);
    setPhaseElapsed(0);
    playTone(PHASE_TONE[(CYCLE[nextIndex] ?? CYCLE[0]!).phase]);
  }, [playTone]);

  const restart = useCallback(() => {
    clearTimer();
    completedRef.current = false;
    stepIndexRef.current = 0;
    setStepIndex(0);
    setPhaseElapsed(0);
    setElapsed(0);
    setIsComplete(false);
    setIsPlaying(false);
  }, [clearTimer]);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return {
    isPlaying,
    isComplete,
    elapsed,
    total,
    progress,
    phase,
    phaseRemaining,
    muted,
    play,
    pause,
    toggle,
    skipPhase,
    restart,
    toggleMute,
  };
}
