import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  Mic,
  Headphones,
  Users,
  Shield,
  Plus,
  Clock,
  Globe,
  MapPin,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useMyRecordings, usePublicRecordings, useOralHistoryStats } from './useOralHistoryData';
import { RecordingPlayer } from './RecordingPlayer';
import { RecordStoryDialog } from './RecordStoryDialog';
import { VolunteerSignupDialog } from './VolunteerSignupDialog';
import { languageLabel, statusLabel, statusColor } from './oralHistoryLabels';
import { formatDuration } from './useMediaRecorder';
import type { RecordingRow } from './oralHistoryApi';

/* ── Reusable honest states ── */

function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Yuklanmoqda…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border p-4 animate-pulse"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
          aria-hidden="true"
        >
          <div className="h-4 w-1/2 rounded bg-gray-200 mb-2" />
          <div className="h-3 w-3/4 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3"
    >
      <span className="flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" /> {message}
      </span>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div
      className="rounded-xl border border-dashed p-6 text-center"
      style={{ borderColor: 'var(--theme-border)' }}
    >
      <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
        {title}
      </p>
      {hint && (
        <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
          {hint}
        </p>
      )}
    </div>
  );
}

/* ── Recording row card ── */

function RecordingCard({
  recording,
  showStatus,
}: {
  recording: RecordingRow;
  showStatus: boolean;
}) {
  const { t } = useTranslation('oral-history');
  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>
            {recording.title}
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
            {recording.storyteller_name}
          </p>
        </div>
        {showStatus && (
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
            style={{ color: statusColor(recording.status), background: 'var(--theme-surface-muted, #f3f4f6)' }}
          >
            {statusLabel(t, recording.status)}
          </span>
        )}
      </div>

      {recording.description && (
        <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--theme-text-secondary)' }}>
          {recording.description}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 text-xs mt-2" style={{ color: 'var(--theme-text-muted)' }}>
        <span className="inline-flex items-center gap-1">
          <Globe className="h-3 w-3" aria-hidden="true" /> {languageLabel(t, recording.language)}
        </span>
        {recording.region && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" aria-hidden="true" /> {recording.region}
          </span>
        )}
        {recording.duration_seconds != null && recording.duration_seconds > 0 && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" /> {formatDuration(recording.duration_seconds)}
          </span>
        )}
      </div>

      <div className="mt-2">
        <RecordingPlayer audioPath={recording.audio_path} title={recording.title} />
      </div>
    </div>
  );
}

/* ── Main Page ── */

export function OralHistoryPage() {
  const { t } = useTranslation('oral-history');
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [recordOpen, setRecordOpen] = useState(false);
  const [volunteerOpen, setVolunteerOpen] = useState(false);

  const mine = useMyRecordings(userId);
  const publicRecs = usePublicRecordings({ limit: 24 });
  const { stats, refetch: refetchStats } = useOralHistoryStats(userId);

  function handleCreated() {
    void mine.refetch();
    void publicRecs.refetch();
    void refetchStats();
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div
        className="rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 40%, #1e40af 100%)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-6 w-6 text-blue-300" aria-hidden="true" />
          <Badge variant="info" size="sm" className="bg-blue-400/20 text-blue-200 border-blue-400/30">
            {t('hero.badge')}
          </Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{t('hero.title')}</h1>
        <p className="text-blue-200 max-w-2xl text-sm">{t('hero.subtitle')}</p>
        <div className="flex flex-wrap gap-3 mt-4">
          <Button
            className="bg-blue-500 hover:bg-blue-600 text-white"
            onClick={() => setRecordOpen(true)}
            disabled={!userId}
          >
            <Mic className="h-4 w-4" aria-hidden="true" /> {t('hero.recordCta')}
          </Button>
          <Button
            variant="outline"
            className="border-blue-400/50 text-blue-100 hover:bg-blue-400/10"
            onClick={() => setVolunteerOpen(true)}
            disabled={!userId}
          >
            <Users className="h-4 w-4" aria-hidden="true" /> {t('hero.volunteerCta')}
          </Button>
        </div>
        {!userId && <p className="text-blue-200 text-xs mt-2">{t('common.signInToContribute')}</p>}
      </div>

      {/* Real impact stats */}
      <div className="grid grid-cols-2 gap-3">
        <div
          className="p-4 rounded-xl border text-center"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
        >
          <Headphones className="h-5 w-5 mx-auto text-purple-600" aria-hidden="true" />
          <div className="font-bold text-xl mt-1" style={{ color: '#7c3aed' }}>
            {stats.published}
          </div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('stats.published')}
          </div>
        </div>
        <div
          className="p-4 rounded-xl border text-center"
          style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
        >
          <Mic className="h-5 w-5 mx-auto text-blue-600" aria-hidden="true" />
          <div className="font-bold text-xl mt-1" style={{ color: '#2563eb' }}>
            {stats.myRecordings}
          </div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {t('stats.mine')}
          </div>
        </div>
      </div>

      {/* My recordings (signed-in only) */}
      {userId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <Mic className="h-5 w-5 text-blue-600" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                    {t('mine.title')}
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                    {t('mine.subtitle')}
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => setRecordOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> {t('mine.new')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {mine.loading ? (
              <ListSkeleton rows={2} />
            ) : mine.error ? (
              <ErrorState message={t('errors.loadFailed')} onRetry={mine.refetch} />
            ) : mine.data.length === 0 ? (
              <EmptyState title={t('mine.empty')} hint={t('mine.emptyHint')} />
            ) : (
              <div className="space-y-3">
                {mine.data.map((r) => (
                  <RecordingCard key={r.id} recording={r} showStatus />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Public gallery (published + consented) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50">
              <Headphones className="h-5 w-5 text-purple-600" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('gallery.title')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('gallery.subtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {publicRecs.loading ? (
            <ListSkeleton rows={3} />
          ) : publicRecs.error ? (
            <ErrorState message={t('errors.loadFailed')} onRetry={publicRecs.refetch} />
          ) : publicRecs.data.length === 0 ? (
            <EmptyState title={t('gallery.empty')} hint={t('gallery.emptyHint')} />
          ) : (
            <div className="space-y-3">
              {publicRecs.data.map((r) => (
                <RecordingCard key={r.id} recording={r} showStatus={false} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Volunteer program */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50">
              <Users className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>
                {t('volunteer.sectionTitle')}
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                {t('volunteer.sectionSubtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" onClick={() => setVolunteerOpen(true)} disabled={!userId}>
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('hero.volunteerCta')}
          </Button>
          {!userId && (
            <p className="text-xs mt-2 text-center" style={{ color: 'var(--theme-text-muted)' }}>
              {t('common.signInToContribute')}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Ethics notice (honest, non-fabricated commitments) */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>
                {t('ethics.title')}
              </p>
              <p>{t('ethics.body')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      {userId && (
        <>
          <RecordStoryDialog
            isOpen={recordOpen}
            onClose={() => setRecordOpen(false)}
            userId={userId}
            onCreated={handleCreated}
          />
          <VolunteerSignupDialog isOpen={volunteerOpen} onClose={() => setVolunteerOpen(false)} />
        </>
      )}
    </div>
  );
}
