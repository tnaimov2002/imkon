/**
 * RecordingPlayer — plays an oral-history recording from a short-lived signed
 * URL. The URL is fetched lazily on first play so we do not mint URLs for rows
 * the user never listens to. Honest states: loading, error, and a real <audio>
 * element (native, accessible controls) once the URL resolves.
 */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Loader2, AlertTriangle } from 'lucide-react';
import { getAudioSignedUrl } from './oralHistoryApi';

interface Props {
  audioPath: string | null;
  title: string;
}

export function RecordingPlayer({ audioPath, title }: Props) {
  const { t } = useTranslation('oral-history');
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!audioPath) return;
    setLoading(true);
    setError(null);
    const res = await getAudioSignedUrl(audioPath);
    setLoading(false);
    if (res.error || !res.data) {
      setError(t('player.error'));
      return;
    }
    setUrl(res.data);
  }, [audioPath, t]);

  if (!audioPath) {
    return (
      <p className="text-xs flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {t('player.noAudio')}
      </p>
    );
  }

  if (url) {
    return (
      <audio
        controls
        src={url}
        className="w-full mt-1"
        aria-label={t('player.ariaLabel', { title })}
      >
        {t('player.unsupported')}
      </audio>
    );
  }

  if (error) {
    return (
      <button
        type="button"
        onClick={load}
        className="text-xs flex items-center gap-1 text-red-600 hover:underline min-h-[44px]"
      >
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {error} — {t('player.retry')}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={load}
      disabled={loading}
      className="inline-flex items-center gap-2 text-xs font-medium text-blue-700 hover:underline min-h-[44px]"
      aria-label={t('player.playAria', { title })}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Play className="h-4 w-4" aria-hidden="true" />
      )}
      {loading ? t('player.loading') : t('player.play')}
    </button>
  );
}
