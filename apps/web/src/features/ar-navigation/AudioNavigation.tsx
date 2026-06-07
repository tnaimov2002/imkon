import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Volume2, Play, Pause, SkipForward, RotateCcw, Settings, AlertTriangle, Route as RouteIcon } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  getRoutes,
  extractRouteSteps,
  localized,
  startNavigationSession,
  completeNavigationSession,
  type ArnRoute,
} from './arNavigationApi';
import { useSpeech, vibrate, isVibrationSupported, type SpeechRate } from './useSpeech';

interface Props { onBack: () => void; }

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

export function AudioNavigation({ onBack }: Props) {
  const { t, i18n } = useTranslation('ar-navigation');
  const { user } = useAuth();
  const speech = useSpeech();

  const [state, setState] = useState<LoadState>('loading');
  const [routes, setRoutes] = useState<ArnRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<SpeechRate>('normal');
  const [vibrationOn, setVibrationOn] = useState(false);

  const sessionIdRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    const res = await getRoutes();
    if (res.backendMissing) { setState('unavailable'); return; }
    if (res.error) { setState('error'); return; }
    // Only routes that have structured turn-by-turn steps are useful for audio nav.
    setRoutes(res.items);
    setState('ready');
  }, []);

  useEffect(() => { load(); }, [load]);

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? null;

  // Resolve localized step instruction strings for display + speech.
  const steps = useMemo<string[]>(() => {
    if (!selectedRoute) return [];
    return extractRouteSteps(selectedRoute).map((s) => localized(s.instruction, i18n.language));
  }, [selectedRoute, i18n.language]);

  const announce = useCallback((index: number) => {
    const text = steps[index];
    if (!text) return;
    speech.speak(text, rate, i18n.language);
    if (vibrationOn) vibrate(120);
  }, [steps, speech, rate, i18n.language, vibrationOn]);

  // Speak the current step whenever it changes while playing.
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      announce(currentStep);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, isPlaying]);

  const selectRoute = useCallback(async (route: ArnRoute) => {
    speech.cancel();
    setSelectedRouteId(route.id);
    setCurrentStep(0);
    setIsPlaying(false);
    // Real session telemetry (best-effort, never blocks UX).
    if (user?.id) {
      const sess = await startNavigationSession(user.id, {
        navigation_mode: 'audio',
        route_type: route.route_type ?? undefined,
        to_location: { route_id: route.id },
        distance_meters: route.distance_meters,
      });
      if (sess.data) sessionIdRef.current = sess.data.id;
    }
  }, [speech, user?.id]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      speech.cancel();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      announce(currentStep);
    }
  }, [isPlaying, speech, announce, currentStep]);

  const goNext = useCallback(() => {
    setCurrentStep((s) => {
      const next = Math.min(steps.length - 1, s + 1);
      if (next === steps.length - 1 && sessionIdRef.current) {
        completeNavigationSession(sessionIdRef.current);
      }
      return next;
    });
  }, [steps.length]);

  const goPrev = useCallback(() => {
    setCurrentStep((s) => Math.max(0, s - 1));
  }, []);

  const repeat = useCallback(() => {
    announce(currentStep);
  }, [announce, currentStep]);

  // Stop speech when leaving / changing route.
  useEffect(() => () => { speech.cancel(); }, [speech]);

  const stepCount = steps.length;
  const progressPct = stepCount > 0 ? ((currentStep + 1) / stepCount) * 100 : 0;
  const routeTitle = selectedRoute?.accessibility_notes ?? t('routesView.accessibleRoute');

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('audioNav.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🔊 {t('audioNav.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('audioNav.subtitle')}</p>

      {!speech.supported && (
        <div className="ar-state" role="status" style={{ marginBottom: '1rem' }}>
          <AlertTriangle size={24} aria-hidden="true" />
          <p>{t('audioNav.ttsUnsupported')}</p>
        </div>
      )}

      {/* Route selection */}
      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>🧭 {t('audioNav.chooseRoute')}</h2>

        {state === 'loading' && <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>}

        {(state === 'unavailable' || state === 'error') && (
          <div className="ar-state" role={state === 'error' ? 'alert' : 'status'}>
            <AlertTriangle size={28} aria-hidden="true" />
            <p>{state === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
            <button className="ar-btn ar-btn-outline" onClick={load}>{t('common.retry')}</button>
          </div>
        )}

        {state === 'ready' && (
          routes.length === 0 ? (
            <p className="ar-state" role="status"><RouteIcon size={28} aria-hidden="true" />{t('audioNav.noRoutes')}</p>
          ) : (
            <div role="list">
              {routes.map((r) => {
                const selected = selectedRouteId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="listitem"
                    className={`ar-topic-row ${selected ? 'selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => selectRoute(r)}
                  >
                    <div style={{ fontSize: '1.4rem' }} aria-hidden="true">🧭</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{r.accessibility_notes ?? t('routesView.accessibleRoute')}</div>
                      {typeof r.distance_meters === 'number' && <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t('routesView.distanceMeters', { value: Math.round(r.distance_meters) })}</div>}
                    </div>
                    {selected && <span className="ar-badge ar-badge-cyan">✓ {t('common.selected')}</span>}
                  </button>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* No route selected → honest empty state */}
      {state === 'ready' && routes.length > 0 && !selectedRoute && (
        <p className="ar-state" role="status">{t('audioNav.noRouteSelected')}</p>
      )}

      {/* Active guidance — only when a route with steps is selected */}
      {selectedRoute && (
        stepCount === 0 ? (
          <p className="ar-state" role="status">{t('audioNav.noSteps')}</p>
        ) : (
          <>
            <div style={{ background: 'var(--ar-gradient-dark)', borderRadius: '20px', padding: '1.5rem', color: 'white', marginBottom: '1.5rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <Volume2 size={32} style={{ color: '#00f5d4', marginBottom: '0.5rem' }} aria-hidden="true" />
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{routeTitle}</div>
              </div>

              {/* Current step — aria-live so AT users hear step changes */}
              <div
                aria-live="polite"
                aria-atomic="true"
                style={{ background: 'rgba(0,245,212,0.1)', borderRadius: '14px', padding: '1rem', border: '1px solid rgba(0,245,212,0.2)', marginBottom: '1rem', textAlign: 'center' }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{steps[currentStep]}</div>
              </div>

              {/* Playback controls */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                <button type="button" onClick={goPrev} disabled={currentStep === 0} aria-label={t('audioNav.previous')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                  <SkipForward size={18} style={{ transform: 'rotate(180deg)' }} aria-hidden="true" />
                </button>
                {speech.supported && (
                  <button type="button" onClick={togglePlay} aria-label={isPlaying ? t('audioNav.pause') : t('audioNav.play')} style={{ background: 'var(--ar-neon)', border: 'none', borderRadius: '50%', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#0c4a6e' }}>
                    {isPlaying ? <Pause size={24} aria-hidden="true" /> : <Play size={24} aria-hidden="true" />}
                  </button>
                )}
                {speech.supported && (
                  <button type="button" onClick={repeat} aria-label={t('audioNav.repeat')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                    <RotateCcw size={18} aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={goNext} disabled={currentStep >= stepCount - 1} aria-label={t('audioNav.next')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                  <SkipForward size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Progress with role=progressbar */}
              <div
                className="ar-progress-track"
                role="progressbar"
                aria-label={t('audioNav.progressLabel')}
                aria-valuemin={1}
                aria-valuemax={stepCount}
                aria-valuenow={currentStep + 1}
                aria-valuetext={t('audioNav.stepLabel', { current: currentStep + 1, total: stepCount })}
              >
                <div className="ar-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', opacity: 0.7, marginTop: '0.3rem' }}>
                <span>{t('audioNav.stepLabel', { current: currentStep + 1, total: stepCount })}</span>
                {typeof selectedRoute.distance_meters === 'number' && <span>{t('routesView.distanceMeters', { value: Math.round(selectedRoute.distance_meters) })}</span>}
              </div>
            </div>

            {/* Speed selector */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>{t('audioNav.speedLabel')}</span>
              <div style={{ display: 'flex', gap: '0.4rem' }} role="group" aria-label={t('audioNav.speedLabel')}>
                {([['slow', t('audioNav.speedSlow')], ['normal', t('audioNav.speedNormal')], ['fast', t('audioNav.speedFast')]] as const).map(([val, label]) => (
                  <button key={val} type="button" aria-pressed={rate === val} className={`ar-btn ${rate === val ? 'ar-btn-primary' : 'ar-btn-outline'}`} onClick={() => setRate(val)} style={{ flex: 1, fontSize: '0.78rem', padding: '0.5rem' }}>{label}</button>
                ))}
              </div>
            </div>

            {/* All steps — real, keyboard-operable */}
            <div className="ar-section">
              <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📋 {t('audioNav.allSteps')}</h2>
              <div role="list">
                {steps.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    role="listitem"
                    className={`ar-topic-row ${i === currentStep ? 'selected' : ''}`}
                    aria-current={i === currentStep ? 'step' : undefined}
                    aria-label={t('audioNav.goToStep', { number: i + 1 })}
                    onClick={() => { setCurrentStep(i); if (speech.supported) announce(i); }}
                    style={i < currentStep ? { opacity: 0.6 } : undefined}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: i === currentStep ? 'var(--ar-gradient)' : i < currentStep ? '#d1fae5' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: i === currentStep ? 'white' : '#6b7280', fontWeight: 700, flexShrink: 0 }} aria-hidden="true">
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#111827' }}>{s}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Settings — real interactive controls bound to state */}
            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '1rem' }}>
              <h2 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.5rem' }}><Settings size={14} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {t('audioNav.settings')}</h2>
              <div className="ar-toggle-row">
                <div>
                  <label htmlFor="arn-vibration">{t('audioNav.vibration')}</label>
                  <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{isVibrationSupported() ? t('audioNav.vibrationDesc') : t('audioNav.vibrationUnsupported')}</div>
                </div>
                <input
                  id="arn-vibration"
                  type="checkbox"
                  checked={vibrationOn}
                  disabled={!isVibrationSupported()}
                  onChange={(e) => setVibrationOn(e.target.checked)}
                  style={{ width: 22, height: 22 }}
                />
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
