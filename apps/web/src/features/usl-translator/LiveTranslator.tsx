import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Camera, CameraOff, Volume2, Trash2, Save, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCamera, useSpeechSynthesis } from './uslHooks';
import { useSigns } from './useUslData';
import { insertSession } from './uslApi';
import { localizedWord } from './localized';

interface Props {
  onBack: () => void;
}

export function LiveTranslator({ onBack }: Props) {
  const { t, i18n } = useTranslation('usl-translator');
  const { user } = useAuth();
  const camera = useCamera();
  const tts = useSpeechSynthesis();
  const { data: signs, loading: signsLoading } = useSigns();

  const videoRef = useRef<HTMLVideoElement>(null);
  const startedAtRef = useRef<number | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Attach the real MediaStream to the <video> element when active.
  useEffect(() => {
    const el = videoRef.current;
    if (el && camera.stream) {
      el.srcObject = camera.stream;
    }
    if (camera.status === 'active' && startedAtRef.current === null) {
      startedAtRef.current = Date.now();
    }
  }, [camera.stream, camera.status]);

  const handleStop = () => {
    camera.stop();
    startedAtRef.current = null;
  };

  const addSign = (word: string) => {
    setPicked((prev) => [...prev, word]);
  };

  const speakResult = () => {
    if (!tts.supported) {
      toast.error(t('common.demoMode'), { description: t('liveScreen.speak') });
      return;
    }
    if (picked.length === 0) return;
    tts.speak(picked.join(', '), i18n.language === 'ru' ? 'ru' : 'uz');
  };

  const saveSession = async () => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    if (picked.length === 0) return;
    setSaving(true);
    const duration = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : 0;
    const { error } = await insertSession({
      user_id: user.id,
      session_type: 'sign-to-text',
      input_data: { mode: 'demo-manual' },
      output_data: { words: picked },
      duration_seconds: duration,
    });
    setSaving(false);
    if (error) {
      toast.error(t('common.saveFailed'), { description: error });
      return;
    }
    toast.success(t('liveScreen.sessionSaved'));
    setPicked([]);
  };

  const overlayText = useMemo(() => {
    switch (camera.status) {
      case 'requesting':
        return t('liveScreen.requesting');
      case 'active':
        return t('liveScreen.active');
      case 'denied':
        return t('liveScreen.denied');
      case 'unsupported':
        return t('liveScreen.unsupported');
      case 'error':
        return camera.errorMessage ?? t('liveScreen.errorTitle');
      default:
        return t('liveScreen.enableHint');
    }
  }, [camera.status, camera.errorMessage, t]);

  return (
    <div>
      <button className="usl-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="usl-screen-title">📹 {t('liveScreen.title')}</h1>
      <p className="usl-screen-sub">{t('liveScreen.subtitle')}</p>

      {/* Camera viewport */}
      <div className="usl-camera">
        <div className="usl-camera-view">
          <video
            ref={videoRef}
            className="usl-camera-video"
            autoPlay
            playsInline
            muted
            aria-label={t('liveScreen.active')}
            style={{ display: camera.status === 'active' ? 'block' : 'none' }}
          />
          {camera.status !== 'active' && (
            <div className="usl-camera-placeholder">
              <div className="usl-hand" aria-hidden="true">🤟</div>
              <p className="usl-camera-placeholder-title">{t('liveScreen.enableCamera')}</p>
              <p className="usl-camera-placeholder-hint">{overlayText}</p>
              {(camera.status === 'idle' || camera.status === 'denied' || camera.status === 'error') && (
                <button className="usl-btn usl-btn-primary usl-mt" onClick={camera.start}>
                  <Camera size={16} aria-hidden="true" /> {t('liveScreen.start')}
                </button>
              )}
            </div>
          )}
          {/* Honest demo label — always present, never claims recognition */}
          <div className="usl-demo-overlay" role="note">
            🧪 {t('common.demoMode')} — {t('liveScreen.activeHint')}
          </div>
        </div>
        <div className="usl-camera-controls">
          <button
            type="button"
            className="usl-camera-toggle"
            onClick={camera.status === 'active' ? handleStop : camera.start}
            aria-label={camera.status === 'active' ? t('liveScreen.stop') : t('liveScreen.start')}
            data-active={camera.status === 'active'}
          >
            {camera.status === 'active' ? <CameraOff size={20} aria-hidden="true" /> : <Camera size={20} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="usl-camera-secondary"
            onClick={speakResult}
            disabled={picked.length === 0 || !tts.supported}
            aria-label={t('liveScreen.speak')}
          >
            <Volume2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Manual sign picker (honest: no auto recognition) */}
      <div className="usl-section usl-mt">
        <h2 className="usl-h3">{t('liveScreen.manualTitle')}</h2>
        <p className="usl-screen-sub">{t('liveScreen.manualHint')}</p>
        {signsLoading ? (
          <div className="usl-chip-row" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="usl-chip usl-chip-skeleton" />
            ))}
          </div>
        ) : (
          <div className="usl-chip-row" role="group" aria-label={t('liveScreen.manualTitle')}>
            {signs.map((s) => (
              <button
                key={s.id}
                type="button"
                className="usl-chip"
                onClick={() => addSign(localizedWord(s, i18n.language))}
              >
                <Plus size={12} aria-hidden="true" /> {localizedWord(s, i18n.language)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Session result */}
      <div className="usl-section usl-mt">
        <div className="usl-result-head">
          <h2 className="usl-h3">📝 {t('liveScreen.resultTitle')}</h2>
          <div className="usl-result-actions">
            <button
              type="button"
              className="usl-btn usl-btn-outline usl-btn-sm"
              onClick={() => setPicked([])}
              disabled={picked.length === 0}
            >
              <Trash2 size={14} aria-hidden="true" /> {t('liveScreen.clear')}
            </button>
            <button
              type="button"
              className="usl-btn usl-btn-primary usl-btn-sm"
              onClick={saveSession}
              disabled={picked.length === 0 || saving}
              aria-busy={saving || undefined}
            >
              <Save size={14} aria-hidden="true" /> {t('liveScreen.saveSession')}
            </button>
          </div>
        </div>
        <div className="usl-result-box" role="status" aria-live="polite">
          {picked.length > 0 ? (
            <div className="usl-chip-row">
              {picked.map((word, i) => (
                <span key={`${word}-${i}`} className="usl-badge usl-badge-green usl-badge-lg">{word}</span>
              ))}
            </div>
          ) : (
            <p className="usl-empty-text">{t('liveScreen.resultEmpty')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
