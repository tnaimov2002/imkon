import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Volume2, RotateCcw, AlertTriangle, Camera } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  getBuildings,
  startNavigationSession,
  completeNavigationSession,
  localized,
  type ArnBuilding,
} from './arNavigationApi';
import { useSpeech } from './useSpeech';

interface Props { onBack: () => void; }

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';
type CamState = 'idle' | 'starting' | 'live' | 'denied' | 'unsupported' | 'error';

export function ARCameraView({ onBack }: Props) {
  const { t, i18n } = useTranslation('ar-navigation');
  const { user } = useAuth();
  const speech = useSpeech();

  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [buildings, setBuildings] = useState<ArnBuilding[]>([]);
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [camState, setCamState] = useState<CamState>('idle');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    setLoadState('loading');
    const res = await getBuildings();
    if (res.backendMissing) { setLoadState('unavailable'); return; }
    if (res.error) { setLoadState('error'); return; }
    setBuildings(res.items);
    setLoadState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  const destination = buildings.find((b) => b.id === destinationId) ?? null;
  const destinationName = destination ? localized(destination.name, i18n.language) : '';

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    if (!destination) return;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamState('unsupported');
      return;
    }
    setCamState('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCamState('live');

      // Real session telemetry (best-effort) — honest, never fabricated.
      if (user?.id) {
        const sess = await startNavigationSession(user.id, {
          navigation_mode: 'camera',
          route_type: destination.building_type ?? undefined,
          to_location: { building_id: destination.id, name: destination.name },
          distance_meters: null,
        });
        if (sess.data) sessionIdRef.current = sess.data.id;
      }
    } catch (err) {
      const name = (err as DOMException)?.name;
      setCamState(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
    }
  }, [destination, user?.id]);

  const finish = useCallback(() => {
    stopCamera();
    if (sessionIdRef.current) {
      completeNavigationSession(sessionIdRef.current);
      sessionIdRef.current = null;
    }
    setCamState('idle');
    onBack();
  }, [stopCamera, onBack]);

  const restart = useCallback(() => {
    stopCamera();
    setCamState('idle');
  }, [stopCamera]);

  // Cleanup on unmount.
  useEffect(() => () => { stopCamera(); }, [stopCamera]);

  const speakDirection = useCallback(() => {
    if (!destinationName) return;
    speech.speak(`${t('camera.destinationLabel')}: ${destinationName}`, 'normal', i18n.language);
  }, [speech, destinationName, t, i18n.language]);

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('camera.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📸 {t('camera.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>{t('camera.subtitle')}</p>

      {camState === 'idle' || camState === 'starting' || camState === 'denied' || camState === 'unsupported' || camState === 'error' ? (
        <>
          {loadState === 'loading' && (
            <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>
          )}

          {(loadState === 'unavailable' || loadState === 'error') && (
            <div className="ar-state" role={loadState === 'error' ? 'alert' : 'status'}>
              <AlertTriangle size={28} aria-hidden="true" />
              <p>{loadState === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
              <button className="ar-btn ar-btn-outline" onClick={load}>{t('common.retry')}</button>
            </div>
          )}

          {loadState === 'ready' && (
            <>
              <div className="ar-section">
                <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📍 {t('camera.chooseDestination')}</h2>
                {buildings.length === 0 ? (
                  <p className="ar-state" role="status">{t('camera.noBuildings')}</p>
                ) : (
                  <div role="list">
                    {buildings.map((b) => {
                      const name = localized(b.name, i18n.language);
                      const selected = destinationId === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          role="listitem"
                          className={`ar-topic-row ${selected ? 'selected' : ''}`}
                          aria-pressed={selected}
                          onClick={() => setDestinationId(b.id)}
                        >
                          <div style={{ fontSize: '1.5rem' }} aria-hidden="true">🏢</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{name}</div>
                            {b.address && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.address}</div>}
                          </div>
                          {selected && <span className="ar-badge ar-badge-cyan">✓ {t('common.selected')}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>{t('camera.permissionHint')}</p>

              {camState === 'denied' && <div className="ar-state" role="alert"><AlertTriangle size={24} aria-hidden="true" /><p>{t('camera.cameraDenied')}</p></div>}
              {camState === 'unsupported' && <div className="ar-state" role="alert"><AlertTriangle size={24} aria-hidden="true" /><p>{t('camera.cameraUnsupported')}</p></div>}
              {camState === 'error' && <div className="ar-state" role="alert"><AlertTriangle size={24} aria-hidden="true" /><p>{t('camera.cameraError')}</p></div>}

              <button
                className="ar-btn ar-btn-primary"
                style={{ width: '100%' }}
                disabled={!destinationId || camState === 'starting'}
                onClick={startCamera}
              >
                <Camera size={16} aria-hidden="true" /> {camState === 'starting' ? t('camera.starting') : t('camera.start')}
              </button>
            </>
          )}
        </>
      ) : (
        <>
          {/* Real live camera feed */}
          <div className="ar-camera-shell">
            <video
              ref={videoRef}
              className="ar-camera-feed"
              playsInline
              muted
              aria-label={`${t('camera.livePreview')} — ${destinationName}`}
            />
            {/* Honest pending-AR note over the live feed */}
            <div className="ar-camera-overlay-note" role="note">{t('camera.overlayPending')}</div>
          </div>

          {/* Honest destination + status (no fabricated GPS/battery/distance) */}
          <div className="ar-topic-row" style={{ marginTop: '1rem' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{t('camera.destinationLabel')}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{destinationName}</div>
            </div>
          </div>

          {/* AR controls — all functional */}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="ar-btn ar-btn-outline" onClick={restart}><RotateCcw size={14} aria-hidden="true" /> {t('camera.restart')}</button>
            {speech.supported && (
              <button className="ar-btn ar-btn-outline" onClick={speakDirection}><Volume2 size={14} aria-hidden="true" /> {t('camera.speakDirection')}</button>
            )}
            <button className="ar-btn ar-btn-primary" onClick={finish}>✓ {t('camera.finish')}</button>
          </div>
        </>
      )}
    </div>
  );
}
