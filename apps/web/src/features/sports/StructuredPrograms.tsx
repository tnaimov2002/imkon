/**
 * StructuredPrograms — multi-week programs from real sp_programs.
 * Enroll writes a real row to sp_user_programs (RLS-scoped to the user).
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Users, Clock, Star, Stethoscope, CheckCircle2 } from 'lucide-react';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { usePrograms, useMyPrograms } from './useSportsData';
import { enrollProgram, type ProgramRow } from './sportsApi';
import { localizedText } from './localized';
import { activityEmoji, SportsError, SportsEmpty, SportsSkeletonGrid } from './sportsShared';

interface Props {
  onBack: () => void;
}

function levelClass(level: string | null): string {
  if (level === 'advanced') return 'advanced';
  if (level === 'intermediate') return 'intermediate';
  return 'beginner';
}

function bannerGradient(level: string | null): string {
  if (level === 'advanced') return 'linear-gradient(135deg, #f59e0b, #ef4444)';
  if (level === 'intermediate') return 'linear-gradient(135deg, #0d9488, #059669)';
  return 'var(--sp-gradient)';
}

export function StructuredPrograms({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { user } = useAuth();
  const { data: programs, loading, error, refetch } = usePrograms();
  const { data: myPrograms, refetch: refetchMine } = useMyPrograms();

  const [enrollTarget, setEnrollTarget] = useState<ProgramRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const enrolledIds = useMemo(
    () => new Set(myPrograms.map((p) => p.program_id).filter(Boolean) as string[]),
    [myPrograms],
  );

  async function handleEnroll() {
    if (!enrollTarget) return;
    if (!user?.id) {
      toast.error(t('common.sign_in_required'));
      return;
    }
    setSubmitting(true);
    const res = await enrollProgram({ user_id: user.id, program_id: enrollTarget.id });
    setSubmitting(false);
    if (res.error || !res.data) {
      toast.error(t('programs.enroll_error'), res.error ? { description: res.error } : undefined);
      return;
    }
    toast.success(t('programs.enroll_success'));
    setEnrollTarget(null);
    void refetchMine();
  }

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('programs.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        {t('programs.subtitle')}
      </p>

      {loading && <SportsSkeletonGrid count={4} label={t('common.loading')} />}

      {!loading && error && (
        <SportsError
          title={t('states.error_title')}
          description={t('states.error_desc')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      )}

      {!loading && !error && programs.length === 0 && (
        <SportsEmpty title={t('states.empty_title')} description={t('states.empty_desc')} />
      )}

      {!loading && !error && programs.length > 0 && (
        <div className="sp-program-grid">
          {programs.map((p) => {
            const name = localizedText(p.name, lang);
            const desc = localizedText(p.description, lang);
            const level = levelClass(p.difficulty_level);
            const isEnrolled = enrolledIds.has(p.id);
            return (
              <div key={p.id} className="sp-program-card" style={{ cursor: 'default' }}>
                <div className="sp-program-banner" style={{ background: bannerGradient(p.difficulty_level) }}>
                  <span style={{ fontSize: '2.5rem' }} aria-hidden="true">
                    {activityEmoji(null, null)}
                  </span>
                  {p.duration_weeks != null && (
                    <span className="sp-prog-dur">
                      <Clock size={11} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-1px' }} />{' '}
                      {t('programs.weeks', { count: p.duration_weeks })}
                    </span>
                  )}
                </div>
                <div className="sp-program-body">
                  <div className="sp-program-title">{name}</div>
                  <div className="sp-program-desc">{desc}</div>

                  {p.medical_clearance_required && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.72rem',
                        color: '#92400e',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <Stethoscope size={13} aria-hidden="true" /> {t('programs.medical_required')}
                    </div>
                  )}

                  <div className="sp-program-meta">
                    <span className={`sp-program-level ${level}`}>{t(`programs.level.${level}`)}</span>
                    {p.enrollment_count != null && (
                      <span className="sp-program-enrollment">
                        <Users size={12} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                        {t('programs.enrolled', { count: p.enrollment_count })}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.75rem',
                      gap: '0.5rem',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: p.is_free ? '#047857' : '#b45309' }}>
                      {p.is_free ? `✓ ${t('common.free')}` : `💎 ${t('common.premium')}`}
                    </span>
                    {Number(p.rating) > 0 && (
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.8rem',
                          color: '#b45309',
                          fontWeight: 700,
                        }}
                      >
                        <Star size={13} fill="#f59e0b" aria-hidden="true" /> {Number(p.rating).toFixed(1)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`sp-btn ${isEnrolled ? 'sp-btn-outline' : 'sp-btn-primary'}`}
                    style={{ width: '100%', marginTop: '0.85rem' }}
                    onClick={() => !isEnrolled && setEnrollTarget(p)}
                    disabled={isEnrolled}
                    aria-disabled={isEnrolled}
                  >
                    {isEnrolled ? (
                      <>
                        <CheckCircle2 size={16} aria-hidden="true" /> {t('programs.already_enrolled')}
                      </>
                    ) : (
                      t('programs.enroll')
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        isOpen={enrollTarget !== null}
        onClose={() => !submitting && setEnrollTarget(null)}
        title={enrollTarget ? t('programs.enroll_confirm_title', { name: localizedText(enrollTarget.name, lang) }) : ''}
        description={t('programs.enroll_confirm_desc')}
        size="md"
      >
        {enrollTarget && (
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="sp-btn sp-btn-outline"
              onClick={() => setEnrollTarget(null)}
              disabled={submitting}
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="sp-btn sp-btn-primary"
              onClick={() => void handleEnroll()}
              disabled={submitting}
            >
              <CheckCircle2 size={16} aria-hidden="true" /> {t('programs.enroll')}
            </button>
          </div>
        )}
      </Dialog>
    </div>
  );
}
