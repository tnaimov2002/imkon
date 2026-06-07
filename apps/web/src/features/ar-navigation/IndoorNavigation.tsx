import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, AlertTriangle, Building2, MapPin, Volume2 } from 'lucide-react';
import {
  getBuildings,
  getWaypoints,
  localized,
  type ArnBuilding,
  type ArnWaypoint,
} from './arNavigationApi';

interface Props {
  onBack: () => void;
  onGoAudio: () => void;
  initialBuildingId?: string | null;
}

type LoadState = 'loading' | 'ready' | 'error' | 'unavailable';

function waypointTypeLabel(type: string | null, t: (k: string) => string): string {
  switch (type) {
    case 'entrance': return t('indoor.typeEntrance');
    case 'reception': return t('indoor.typeReception');
    case 'room': return t('indoor.typeRoom');
    case 'elevator': return t('indoor.typeElevator');
    case 'platform': return t('indoor.typePlatform');
    default: return t('indoor.typeWaypoint');
  }
}

function waypointEmoji(type: string | null): string {
  switch (type) {
    case 'entrance': return '🚪';
    case 'reception': return '🛎️';
    case 'elevator': return '🛗';
    case 'platform': return '🚉';
    default: return '📍';
  }
}

export function IndoorNavigation({ onBack, onGoAudio, initialBuildingId }: Props) {
  const { t, i18n } = useTranslation('ar-navigation');

  const [buildingsState, setBuildingsState] = useState<LoadState>('loading');
  const [buildings, setBuildings] = useState<ArnBuilding[]>([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(initialBuildingId ?? null);

  const [waypointsState, setWaypointsState] = useState<LoadState>('loading');
  const [waypoints, setWaypoints] = useState<ArnWaypoint[]>([]);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);

  const loadBuildings = useCallback(async () => {
    setBuildingsState('loading');
    const res = await getBuildings();
    if (res.backendMissing) { setBuildingsState('unavailable'); return; }
    if (res.error) { setBuildingsState('error'); return; }
    setBuildings(res.items.filter((b) => b.has_indoor_nav !== false));
    setBuildingsState('ready');
  }, []);

  useEffect(() => { loadBuildings(); }, [loadBuildings]);

  const loadWaypoints = useCallback(async (buildingId: string) => {
    setWaypointsState('loading');
    const res = await getWaypoints(buildingId);
    if (res.backendMissing) { setWaypointsState('unavailable'); return; }
    if (res.error) { setWaypointsState('error'); return; }
    setWaypoints(res.items);
    const floors = Array.from(new Set(res.items.map((w) => w.floor_number))).sort((a, b) => a - b);
    setSelectedFloor(floors[0] ?? null);
    setWaypointsState('ready');
  }, []);

  useEffect(() => {
    if (selectedBuildingId) loadWaypoints(selectedBuildingId);
  }, [selectedBuildingId, loadWaypoints]);

  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId) ?? null;

  const floors = useMemo(
    () => Array.from(new Set(waypoints.map((w) => w.floor_number))).sort((a, b) => a - b),
    [waypoints],
  );
  const floorWaypoints = waypoints.filter((w) => w.floor_number === selectedFloor);

  const floorLabel = (n: number): string => (n < 0 ? t('indoor.basement') : t('indoor.floor', { number: n }));

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('indoor.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏢 {t('indoor.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('indoor.subtitle')}</p>

      {selectedBuildingId === null ? (
        <div className="ar-section">
          <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>🏗️ {t('indoor.chooseBuilding')}</h2>

          {buildingsState === 'loading' && <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>}

          {(buildingsState === 'unavailable' || buildingsState === 'error') && (
            <div className="ar-state" role={buildingsState === 'error' ? 'alert' : 'status'}>
              <AlertTriangle size={28} aria-hidden="true" />
              <p>{buildingsState === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
              <button className="ar-btn ar-btn-outline" onClick={loadBuildings}>{t('common.retry')}</button>
            </div>
          )}

          {buildingsState === 'ready' && (
            buildings.length === 0 ? (
              <p className="ar-state" role="status"><Building2 size={28} aria-hidden="true" />{t('indoor.noBuildings')}</p>
            ) : (
              <div role="list">
                {buildings.map((b) => {
                  const name = localized(b.name, i18n.language);
                  return (
                    <button key={b.id} type="button" role="listitem" className="ar-topic-row" onClick={() => setSelectedBuildingId(b.id)}>
                      <div style={{ fontSize: '1.8rem' }} aria-hidden="true">🏢</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{name}</div>
                        {typeof b.floor_count === 'number' && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{t('indoor.floorCount', { count: b.floor_count })}</div>}
                      </div>
                      {typeof b.a11y_score === 'number' && (
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0e7490' }} aria-label={`${t('indoor.a11yScore')}: ${b.a11y_score.toFixed(1)}`}>♿ {b.a11y_score.toFixed(1)}</div>
                          <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>{t('indoor.a11yScore')}</div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )
          )}
        </div>
      ) : (
        <>
          <button className="ar-back" onClick={() => { setSelectedBuildingId(null); setWaypoints([]); }} style={{ marginBottom: '0.5rem' }}>
            <ArrowLeft size={14} aria-hidden="true" /> {selectedBuilding ? localized(selectedBuilding.name, i18n.language) : t('indoor.back')}
          </button>

          {waypointsState === 'loading' && <div aria-busy="true">{[0, 1].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>}

          {(waypointsState === 'unavailable' || waypointsState === 'error') && (
            <div className="ar-state" role={waypointsState === 'error' ? 'alert' : 'status'}>
              <AlertTriangle size={28} aria-hidden="true" />
              <p>{waypointsState === 'unavailable' ? t('common.unavailable') : t('common.error')}</p>
              <button className="ar-btn ar-btn-outline" onClick={() => selectedBuildingId && loadWaypoints(selectedBuildingId)}>{t('common.retry')}</button>
            </div>
          )}

          {waypointsState === 'ready' && (
            waypoints.length === 0 ? (
              <p className="ar-state" role="status"><MapPin size={28} aria-hidden="true" />{t('indoor.noWaypoints')}</p>
            ) : (
              <>
                {/* Floor selector */}
                {floors.length > 1 && (
                  <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', flexWrap: 'wrap' }} role="tablist" aria-label={t('indoor.title')}>
                    {floors.map((f) => (
                      <button
                        key={f}
                        type="button"
                        role="tab"
                        aria-selected={selectedFloor === f}
                        className={`ar-btn ${selectedFloor === f ? 'ar-btn-primary' : 'ar-btn-outline'}`}
                        onClick={() => setSelectedFloor(f)}
                        style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem' }}
                      >
                        {floorLabel(f)}
                      </button>
                    ))}
                  </div>
                )}

                {/* Real waypoint list for the selected floor */}
                <div className="ar-map">
                  <div className="ar-map-header">
                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                      {selectedFloor !== null ? floorLabel(selectedFloor) : ''} — {selectedBuilding ? localized(selectedBuilding.name, i18n.language) : ''}
                    </span>
                  </div>
                  <div className="ar-map-body" style={{ minHeight: 'auto' }}>
                    <h2 className="ar-section-title" style={{ fontSize: '0.85rem', marginBottom: '0.6rem' }}>{t('indoor.waypointsHeading')}</h2>
                    <div role="list">
                      {floorWaypoints.map((w) => {
                        const name = localized(w.name, i18n.language);
                        return (
                          <div key={w.id} className="ar-topic-row" role="listitem" style={{ cursor: 'default' }}>
                            <div style={{ fontSize: '1.4rem' }} aria-hidden="true">{waypointEmoji(w.waypoint_type)}</div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{name || waypointTypeLabel(w.waypoint_type, t)}</div>
                              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{waypointTypeLabel(w.waypoint_type, t)}</div>
                            </div>
                            <span className={`ar-badge ${w.is_accessible !== false ? 'ar-badge-green' : 'ar-badge-amber'}`}>
                              {w.is_accessible !== false ? `♿ ${t('indoor.accessible')}` : t('indoor.notAccessible')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <button className="ar-btn ar-btn-neon" style={{ width: '100%', marginTop: '1rem' }} onClick={onGoAudio}>
                  <Volume2 size={16} aria-hidden="true" /> {t('indoor.startAudio')}
                </button>
              </>
            )
          )}
        </>
      )}
    </div>
  );
}
