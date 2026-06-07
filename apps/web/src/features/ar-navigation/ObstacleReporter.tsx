import { useState, useRef, useEffect, useCallback, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Camera, MapPin, Send, AlertTriangle, X, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSupabaseStorage } from '@/hooks/useSupabase';
import {
  getRecentObstacleReports,
  submitObstacleReport,
  captureLocation,
  type ArnObstacleReport,
  type GeoResult,
} from './arNavigationApi';

interface Props { onBack: () => void; }

type RecentState = 'loading' | 'ready' | 'error' | 'unavailable';

/** Storage bucket reused from the established codebase pattern; a dedicated
 *  bucket is requested in shared-requests (feature-detect fallback below). */
const PHOTO_BUCKET = 'campaign-documents';
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const OBSTACLE_TYPES = [
  { value: 'broken_ramp', emoji: '🚧', color: '#fee2e2' },
  { value: 'damaged_path', emoji: '🕳️', color: '#fef3c7' },
  { value: 'blocked_parking', emoji: '🚗', color: '#dbeafe' },
  { value: 'construction', emoji: '🏗️', color: '#ede9fe' },
  { value: 'water_ice', emoji: '🌧️', color: '#cffafe' },
  { value: 'broken_elevator', emoji: '🚪', color: '#fce7f3' },
  { value: 'other', emoji: '📋', color: '#f5f3ff' },
] as const;

function obstacleEmoji(type: string): string {
  return OBSTACLE_TYPES.find((o) => o.value === type)?.emoji ?? '⚠️';
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function ObstacleReporter({ onBack }: Props) {
  const { t } = useTranslation('ar-navigation');
  const { user } = useAuth();
  const storage = useSupabaseStorage(PHOTO_BUCKET);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [desc, setDesc] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [geo, setGeo] = useState<GeoResult | null>(null);
  const [capturingGeo, setCapturingGeo] = useState(false);
  const [manualLocation, setManualLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recentState, setRecentState] = useState<RecentState>('loading');
  const [recent, setRecent] = useState<ArnObstacleReport[]>([]);

  const loadRecent = useCallback(async () => {
    setRecentState('loading');
    const res = await getRecentObstacleReports(10);
    if (res.backendMissing) { setRecentState('unavailable'); return; }
    if (res.error) { setRecentState('error'); return; }
    setRecent(res.items);
    setRecentState('ready');
  }, []);

  useEffect(() => { loadRecent(); }, [loadRecent]);

  const handlePhotoSelect = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      toast.error(t('obstacles.photoTooLarge'));
      return;
    }
    setPhotoFile(file);
  }, [t]);

  const captureGeo = useCallback(async () => {
    setCapturingGeo(true);
    const result = await captureLocation();
    setGeo(result);
    setCapturingGeo(false);
    if (result.status === 'denied') toast.message(t('obstacles.locationDenied'));
    else if (result.status === 'unsupported') toast.message(t('obstacles.locationUnsupported'));
  }, [t]);

  const showManualLocation = geo !== null && geo.status !== 'ok';

  const handleSubmit = useCallback(async () => {
    if (!selectedType) return;
    if (!user?.id) { toast.error(t('obstacles.loginRequired')); return; }

    setSubmitting(true);
    try {
      // Upload photo first (best-effort; honest error on failure).
      let photoUrl: string | null = null;
      if (photoFile) {
        const ext = photoFile.name.split('.').pop() ?? 'jpg';
        const path = `${user.id}/obstacles/${Date.now()}.${ext}`;
        photoUrl = await storage.upload(path, photoFile);
        if (!photoUrl) {
          toast.error(t('obstacles.photoUploadError'));
          setSubmitting(false);
          return;
        }
      }

      const result = await submitObstacleReport(user.id, {
        obstacle_type: selectedType,
        description: desc.trim() || undefined,
        latitude: geo?.status === 'ok' ? geo.latitude : null,
        longitude: geo?.status === 'ok' ? geo.longitude : null,
        photo_url: photoUrl,
        location_text: showManualLocation ? manualLocation.trim() || undefined : undefined,
      });

      if (result.backendMissing) { toast.error(t('common.unavailable')); setSubmitting(false); return; }
      if (result.error) { toast.error(t('obstacles.submitError')); setSubmitting(false); return; }

      toast.success(t('obstacles.submitSuccess'));
      // Reset form.
      setSelectedType(null);
      setDesc('');
      setPhotoFile(null);
      setGeo(null);
      setManualLocation('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      // Refresh the live feed.
      loadRecent();
    } catch {
      toast.error(t('obstacles.submitError'));
    } finally {
      setSubmitting(false);
    }
  }, [selectedType, user?.id, photoFile, desc, geo, showManualLocation, manualLocation, storage, t, loadRecent]);

  const isBusy = submitting || storage.uploading;

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> {t('obstacles.back')}</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>⚠️ {t('obstacles.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>{t('obstacles.subtitle')}</p>

      {/* Report form */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.75rem' }}>📝 {t('obstacles.formTitle')}</h2>

        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.75rem' }}>{t('obstacles.chooseType')}</legend>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {OBSTACLE_TYPES.map(o => {
              const selected = selectedType === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setSelectedType(o.value)}
                  aria-pressed={selected}
                  style={{ background: selected ? 'var(--ar-gradient)' : o.color, color: selected ? 'white' : '#374151', border: 'none', borderRadius: '10px', padding: '0.6rem 0.75rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', minHeight: 44 }}
                >
                  <span aria-hidden="true">{o.emoji}</span> {t(`obstacles.type.${o.value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label htmlFor="arn-obstacle-desc" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.3rem' }}>{t('obstacles.descLabel')}</label>
        <input
          id="arn-obstacle-desc"
          style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', marginBottom: '0.75rem', boxSizing: 'border-box', minHeight: 44 }}
          placeholder={t('obstacles.descPlaceholder')}
          value={desc}
          onChange={e => setDesc(e.target.value)}
          maxLength={1000}
        />

        {/* Hidden real file input */}
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="ar-btn ar-btn-outline" style={{ flex: 1, fontSize: '0.8rem' }} onClick={() => fileInputRef.current?.click()} disabled={isBusy}>
            <Camera size={14} aria-hidden="true" /> {photoFile ? t('obstacles.photoAttached') : t('obstacles.attachPhoto')}
          </button>
          <button type="button" className="ar-btn ar-btn-outline" style={{ flex: 1, fontSize: '0.8rem' }} onClick={captureGeo} disabled={capturingGeo || isBusy}>
            {capturingGeo ? <Loader2 size={14} className="ar-spin" aria-hidden="true" /> : <MapPin size={14} aria-hidden="true" />}
            {geo?.status === 'ok' ? t('obstacles.locationCaptured') : t('obstacles.addLocation')}
          </button>
        </div>

        {/* Photo chip */}
        {photoFile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.6rem', fontSize: '0.78rem', color: '#374151' }}>
            <CheckCircle2 size={14} style={{ color: '#10b981' }} aria-hidden="true" />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photoFile.name}</span>
            <button type="button" onClick={() => { setPhotoFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} aria-label={t('obstacles.removePhoto')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', minHeight: 44, minWidth: 44 }}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Geolocation success readout */}
        {geo?.status === 'ok' && geo.latitude !== null && geo.longitude !== null && (
          <div role="status" style={{ marginTop: '0.6rem', fontSize: '0.75rem', color: '#155e75' }}>
            <MapPin size={12} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" /> {geo.latitude.toFixed(5)}, {geo.longitude.toFixed(5)}
          </div>
        )}

        {/* Manual location fallback (denial/unsupported) */}
        {showManualLocation && (
          <div style={{ marginTop: '0.6rem' }}>
            <label htmlFor="arn-manual-loc" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.3rem' }}>{t('obstacles.locationManualLabel')}</label>
            <input
              id="arn-manual-loc"
              style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box', minHeight: 44 }}
              placeholder={t('obstacles.locationManualPlaceholder')}
              value={manualLocation}
              onChange={(e) => setManualLocation(e.target.value)}
              maxLength={300}
            />
          </div>
        )}

        <button type="button" className="ar-btn ar-btn-primary" disabled={!selectedType || isBusy} style={{ width: '100%', marginTop: '0.75rem' }} onClick={handleSubmit}>
          {isBusy
            ? <><Loader2 size={14} className="ar-spin" aria-hidden="true" /> {storage.uploading ? t('obstacles.uploadingPhoto') : t('obstacles.submitting')}</>
            : <><Send size={14} aria-hidden="true" /> {t('obstacles.submit')}</>}
        </button>
      </div>

      {/* Recent reports — real query */}
      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📢 {t('obstacles.recentTitle')}</h2>

        {recentState === 'loading' && <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="ar-skeleton-card" />)}</div>}

        {recentState === 'unavailable' && <p className="ar-state" role="status">{t('obstacles.recentUnavailable')}</p>}

        {recentState === 'error' && (
          <div className="ar-state" role="alert">
            <AlertTriangle size={28} aria-hidden="true" />
            <p>{t('common.error')}</p>
            <button className="ar-btn ar-btn-outline" onClick={loadRecent}>{t('common.retry')}</button>
          </div>
        )}

        {recentState === 'ready' && (
          recent.length === 0 ? (
            <p className="ar-state" role="status">{t('obstacles.recentEmpty')}</p>
          ) : (
            <div role="list">
              {recent.map((r) => {
                const active = r.status === 'active';
                return (
                  <div key={r.id} className="ar-topic-row" role="listitem" style={{ cursor: 'default' }}>
                    <div style={{ fontSize: '1.5rem' }} aria-hidden="true">{obstacleEmoji(r.obstacle_type)}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{r.description || t(`obstacles.type.${r.obstacle_type}`, { defaultValue: r.obstacle_type })}</div>
                      <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t(`obstacles.type.${r.obstacle_type}`, { defaultValue: r.obstacle_type })} · {timeAgo(r.created_at)}</div>
                    </div>
                    <span className={`ar-badge ${active ? 'ar-badge-amber' : 'ar-badge-green'}`}>
                      {active ? `⚡ ${t('obstacles.statusActive')}` : `✅ ${t('obstacles.statusResolved')}`}
                    </span>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
