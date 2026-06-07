/**
 * useMediaRecorder — a thin, honest wrapper over the browser MediaRecorder API
 * for capturing an audio story.
 *
 * Honest-state guarantees:
 *  - `isSupported` is false when MediaRecorder or getUserMedia is unavailable;
 *    the UI surfaces a real "not supported" message instead of a fake recorder.
 *  - Microphone permission denial is reported via `error`, never swallowed.
 *  - No audio is fabricated: `blob` is null until a real recording is captured.
 *
 * Returns a recorded Blob + the mime type used, so the caller can upload the
 * exact bytes the browser produced.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type RecorderStatus = 'idle' | 'recording' | 'paused' | 'stopped';

export interface MediaRecorderState {
  isSupported: boolean;
  status: RecorderStatus;
  error: string | null;
  /** Elapsed recording seconds. */
  seconds: number;
  /** The captured recording (null until stopped). */
  blob: Blob | null;
  /** Object URL for local preview playback (revoked on reset/unmount). */
  previewUrl: string | null;
  /** Mime type the recorder actually used. */
  mimeType: string;
  start: () => Promise<void>;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
}

function detectSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

function preferredMime(): string {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {
      /* isTypeSupported may throw on some engines — ignore and keep trying */
    }
  }
  return '';
}

export function useMediaRecorder(): MediaRecorderState {
  const [isSupported] = useState<boolean>(detectSupport);
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const start = useCallback(async () => {
    if (!isSupported) {
      setError('unsupported');
      return;
    }
    setError(null);
    setBlob(null);
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = preferredMime();
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      setMimeType(recorder.mimeType || mime || 'audio/webm');

      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || mime || 'audio/webm';
        const recorded = new Blob(chunksRef.current, { type });
        setBlob(recorded);
        const url = URL.createObjectURL(recorded);
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = url;
        setPreviewUrl(url);
        setStatus('stopped');
        clearTimer();
        stopStream();
      };

      recorder.start();
      recorderRef.current = recorder;
      setStatus('recording');
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch (e) {
      // Honest: surface permission/hardware errors instead of faking a recorder.
      const name = e instanceof DOMException ? e.name : '';
      setError(name === 'NotAllowedError' || name === 'SecurityError' ? 'permission_denied' : 'mic_error');
      setStatus('idle');
      stopStream();
    }
  }, [isSupported, clearTimer, stopStream]);

  const stop = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const pause = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.pause();
      setStatus('paused');
      clearTimer();
    }
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'paused') {
      recorderRef.current.resume();
      setStatus('recording');
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    clearTimer();
    stopStream();
    chunksRef.current = [];
    setBlob(null);
    setSeconds(0);
    setStatus('idle');
    setError(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
  }, [stop, clearTimer, stopStream]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      clearTimer();
      stopStream();
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, [clearTimer, stopStream]);

  return {
    isSupported,
    status,
    error,
    seconds,
    blob,
    previewUrl,
    mimeType,
    start,
    stop,
    pause,
    resume,
    reset,
  };
}

/** Format seconds as M:SS for accessible time display. */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
