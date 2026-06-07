import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import {
  BackButton,
  LoadingState,
  ErrorState,
  EmptyState,
  CompanyOnboarding,
  StatTile,
} from './components';
import { useCompany } from './useCompany';
import {
  enrollInCourse,
  fetchEnrollments,
  fetchTrainingCourses,
  type BizTrainingCourse,
  type BizTrainingEnrollment,
} from './businessApi';

interface Props {
  onBack: () => void;
}

export function EmployeeTraining({ onBack }: Props) {
  const { t } = useTranslation('business-portal');
  const { company, ownerId, loading, error, needsOnboarding, refetch } = useCompany();

  const [courses, setCourses] = useState<BizTrainingCourse[]>([]);
  const [enrollments, setEnrollments] = useState<BizTrainingEnrollment[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!company) return;
    setLoadingData(true);
    setDataError(null);
    const [coursesRes, enrollRes] = await Promise.all([
      fetchTrainingCourses(),
      fetchEnrollments(company.id),
    ]);
    if (coursesRes.error) setDataError(coursesRes.error);
    else setCourses(coursesRes.data ?? []);
    if (!enrollRes.error) setEnrollments(enrollRes.data ?? []);
    setLoadingData(false);
  }, [company]);

  useEffect(() => {
    if (company) load();
  }, [company, load]);

  const enrolledCourseIds = new Set(enrollments.map((e) => e.course_id));
  const completedCount = enrollments.filter((e) => e.completed_at !== null).length;

  const onEnroll = async (courseId: string) => {
    if (!company || !ownerId) return;
    setEnrollingId(courseId);
    const res = await enrollInCourse({ companyId: company.id, courseId, employeeId: ownerId });
    setEnrollingId(null);
    if (res.error || !res.data) {
      toast.error(t('training.enrollError'));
      return;
    }
    toast.success(t('training.enrollSuccess'));
    setEnrollments((prev) => [res.data as BizTrainingEnrollment, ...prev]);
  };

  if (loading) return (<div><BackButton onBack={onBack} /><LoadingState label={t('common.loading')} /></div>);
  if (error) return (<div><BackButton onBack={onBack} /><ErrorState message={error} onRetry={refetch} /></div>);
  if (needsOnboarding) return (<div><BackButton onBack={onBack} /><CompanyOnboarding onCreated={refetch} /></div>);

  return (
    <div>
      <BackButton onBack={onBack} />
      <h1 className="biz-page-title">📚 {t('training.title')}</h1>

      {loadingData && <LoadingState label={t('common.loading')} />}
      {!loadingData && dataError && <ErrorState message={dataError} onRetry={load} />}

      {!loadingData && !dataError && (
        <>
          <div className="biz-stat-grid">
            <StatTile value={String(courses.length)} label={t('training.coursesStat')} color="#b45309" />
            <StatTile value={String(enrollments.length)} label={t('training.enrolledStat')} color="#0ea5e9" />
            <StatTile value={String(completedCount)} label={t('training.completedStat')} color="#10b981" />
          </div>

          {courses.length === 0 ? (
            <EmptyState
              title={t('training.noCoursesTitle')}
              description={t('training.noCoursesDesc')}
            />
          ) : (
            <ul className="biz-list" aria-label={t('training.coursesStat')}>
              {courses.map((c) => {
                const isEnrolled = enrolledCourseIds.has(c.id);
                return (
                  <li key={c.id} className="biz-row">
                    <div className="biz-row-icon" aria-hidden="true">📘</div>
                    <div style={{ flex: 1 }}>
                      <div className="biz-row-title">{c.name}</div>
                      {c.duration_hours !== null && (
                        <div className="biz-row-meta">
                          ⏱ {t('training.hours', { count: c.duration_hours })}
                        </div>
                      )}
                    </div>
                    {isEnrolled ? (
                      <span className="biz-badge biz-badge-green">{t('training.enrolled')}</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={enrollingId === c.id}
                        onClick={() => onEnroll(c.id)}
                      >
                        {t('training.enroll')}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
