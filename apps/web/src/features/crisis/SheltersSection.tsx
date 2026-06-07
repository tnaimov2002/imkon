import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Home, RefreshCw, Phone, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  fetchShelters,
  getCurrentPosition,
  haversineKm,
  type Coords,
  type EmergencyShelter,
} from './crisisApi';

const KNOWN_FEATURES = new Set([
  'wheelchair',
  'ramp',
  'medical_station',
  'accessible_wc',
  'sign_language_staff',
  'sensory',
]);

const KNOWN_STATUS = new Set(['ready', 'full', 'closed']);

interface ShelterWithDistance extends EmergencyShelter {
  distanceKm: number | null;
}

export function SheltersSection() {
  const { t } = useTranslation('crisis');
  const [shelters, setShelters] = useState<EmergencyShelter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<Coords | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchShelters();
      setShelters(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Best-effort geolocation for distance; degrade silently if unavailable.
  useEffect(() => {
    let cancelled = false;
    getCurrentPosition().then((c) => {
      if (!cancelled) setCoords(c);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted: ShelterWithDistance[] = useMemo(() => {
    const withDist = shelters.map((s) => {
      const distanceKm =
        coords && s.latitude != null && s.longitude != null
          ? haversineKm(coords, { lat: Number(s.latitude), lng: Number(s.longitude) })
          : null;
      return { ...s, distanceKm };
    });
    if (coords) {
      withDist.sort((a, b) => {
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }
    return withDist;
  }, [shelters, coords]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-50">
            <Home className="h-5 w-5 text-green-600" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('shelters.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('shelters.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3" aria-hidden="true">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
            <p className="text-sm text-red-800">{t('shelters.loadError')}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={load}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </div>
        ) : sorted.length === 0 ? (
          <p className="text-sm py-2" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('shelters.empty')}
          </p>
        ) : (
          <ul className="space-y-3 list-none p-0">
            {sorted.map((s) => {
              const statusKey = KNOWN_STATUS.has(s.status) ? s.status : 'unknown';
              return (
                <li
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl border"
                  style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                      {s.name}
                    </div>
                    <div className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{s.address}, {s.city}</span>
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                      {s.distanceKm != null
                        ? t('shelters.distance', { km: s.distanceKm.toFixed(1) })
                        : t('shelters.distanceUnknown')}
                      {' • '}
                      {t('shelters.occupancy', { current: s.current_occupancy, capacity: s.capacity })}
                    </div>
                    {s.accessibility_features.length > 0 && (
                      <ul className="flex flex-wrap gap-1 mt-1.5 list-none p-0">
                        {s.accessibility_features.map((f) => (
                          <li key={f}>
                            <Badge variant="info" size="sm">
                              {KNOWN_FEATURES.has(f) ? t(`shelters.features.${f}`) : f}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end shrink-0">
                    <Badge variant={statusKey === 'ready' ? 'success' : statusKey === 'closed' ? 'error' : 'warning'} size="sm">
                      {t(`shelters.status.${statusKey}`)}
                    </Badge>
                    {s.phone && (
                      <a
                        href={`tel:${s.phone}`}
                        aria-label={t('shelters.callLabel', { name: s.name })}
                        className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0050b3] text-[#0050b3] px-3 min-h-[44px] text-sm font-medium hover:bg-[#0050b3]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0050b3] focus-visible:ring-offset-2"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {t('shelters.call')}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
