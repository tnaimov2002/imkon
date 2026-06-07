import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, RefreshCw, Clock, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchVolunteers, type CrisisVolunteer } from './crisisApi';

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

const KNOWN_SKILLS = new Set([
  'transport',
  'medical_escort',
  'shopping',
  'government_office',
  'sign_language',
  'reading_help',
  'document_help',
  'tech_support',
  'teaching',
  'companionship',
  'listening',
  'language_practice',
  'translation',
  'home_repair',
  'emergency',
  'other',
]);

/** True when the volunteer has any availability window for today. */
function isAvailableToday(availability: Record<string, string[]> | null): boolean {
  if (!availability) return false;
  const todayKey = WEEKDAYS[new Date().getDay()] ?? 'monday';
  const windows = availability[todayKey];
  return Array.isArray(windows) && windows.length > 0;
}

interface RankedVolunteer extends CrisisVolunteer {
  availableToday: boolean;
}

export function VolunteersSection() {
  const { t } = useTranslation('crisis');
  const [volunteers, setVolunteers] = useState<CrisisVolunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchVolunteers();
      setVolunteers(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Available-today first, then by fastest response time.
  const ranked: RankedVolunteer[] = useMemo(() => {
    return volunteers
      .map((v) => ({ ...v, availableToday: isAvailableToday(v.availability) }))
      .sort((a, b) => {
        if (a.availableToday !== b.availableToday) return a.availableToday ? -1 : 1;
        return (a.response_time_avg_minutes ?? 999) - (b.response_time_avg_minutes ?? 999);
      })
      .slice(0, 8);
  }, [volunteers]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50">
            <Users className="h-5 w-5 text-purple-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
              {t('volunteers.title')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {t('volunteers.subtitle')}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2" aria-hidden="true">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
            <p className="text-sm text-red-800">{t('volunteers.loadError')}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={load}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </div>
        ) : ranked.length === 0 ? (
          <p className="text-sm py-2" style={{ color: 'var(--theme-text-secondary)' }}>
            {t('volunteers.empty')}
          </p>
        ) : (
          <ul className="space-y-2 list-none p-0">
            {ranked.map((v) => (
              <li
                key={v.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl border"
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
                    {v.full_name}
                  </div>
                  <div className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {v.response_time_avg_minutes != null && (
                      <span>{t('volunteers.responseTime', { min: v.response_time_avg_minutes })}</span>
                    )}
                    <span aria-hidden="true">•</span>
                    <span>{t('volunteers.completed', { count: v.requests_completed })}</span>
                  </div>
                  {v.skills.length > 0 && (
                    <ul className="flex flex-wrap gap-1 mt-1.5 list-none p-0" aria-label={t('volunteers.skillsLabel')}>
                      {v.skills.slice(0, 4).map((s) => (
                        <li key={s}>
                          <Badge variant="default" size="sm">
                            {KNOWN_SKILLS.has(s) ? t(`volunteers.skills.${s}`) : s}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="shrink-0">
                  {v.availableToday ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full bg-green-100 text-green-800 px-3 py-1 text-sm font-medium"
                      aria-label={t('volunteers.availableLabel')}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {t('volunteers.available')}
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 text-gray-700 px-3 py-1 text-sm font-medium"
                      aria-label={t('volunteers.unavailableLabel')}
                    >
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      {t('volunteers.unavailable')}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
