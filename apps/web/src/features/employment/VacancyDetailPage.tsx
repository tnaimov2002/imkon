import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Building2, MapPin, Briefcase, Clock, ArrowLeft, CheckCircle,
  Star, Globe, Loader2, Send, DollarSign,
  Accessibility, Wrench, Info,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { useAuth } from '@/features/auth/AuthProvider';
import { applyToVacancy, getVacancyById, formatSalary, type Vacancy as VacancyProp } from './employmentApi';

interface VacancyDetail {
  id: string;
  title: string;
  description_md: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  benefits: string[] | null;
  employment_type: string;
  work_arrangement: string;
  salary_min_uzs: number | null;
  salary_max_uzs: number | null;
  suitable_for_disabilities: string[] | null;
  workplace_adaptations: string[] | null;
  required_skills: string[] | null;
  experience_years_min: number | null;
  status: string;
  created_at: string;
  org_name: string | null;
  org_region: string | null;
  org_logo: string | null;
  org_website: string | null;
  org_industry: string | null;
  org_description: string | null;
  pwd_friendly_score: number | null;
  org_verified: boolean;
  total_pwd_employees: number | null;
  application_count: number;
}

const WORK_ICONS: Record<string, string> = { remote: '🏠', hybrid: '🔄', onsite: '🏢' };

export function VacancyDetailPage({ vacancy: propVacancy, onBack }: { vacancy?: VacancyProp; onBack?: () => void } = {}) {
  const { t } = useTranslation('employment');
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const applyDialog = useDialog();

  const [vacancy, setVacancy] = useState<VacancyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const negotiable = t('salary.negotiable', { defaultValue: 'Kelishiladi' });
  const salaryUnit = t('salary.unit', { defaultValue: "so'm" });
  const workLabel = (key: string) => `${WORK_ICONS[key] ?? ''} ${t(`work_arrangement.${key}`, { defaultValue: key })}`.trim();
  const typeLabel = (key: string) => t(`employment_type.${key}`, { defaultValue: key });
  const disabilityLabel = (key: string) => t(`disability.${key}`, { defaultValue: key });

  const salaryText = (min: number | null, max: number | null) => {
    const base = formatSalary(min, max, negotiable);
    return min || max ? `${base} ${salaryUnit}` : base;
  };

  useEffect(() => {
    // If vacancy passed as prop, use it directly
    if (propVacancy) {
      setVacancy({
        id: propVacancy.id,
        title: propVacancy.title,
        description_md: propVacancy.description_md ?? null,
        responsibilities: propVacancy.responsibilities ?? null,
        requirements: propVacancy.requirements ?? null,
        benefits: propVacancy.benefits ?? (propVacancy.benefits_details as string[] | undefined) ?? null,
        employment_type: propVacancy.employment_type,
        work_arrangement: propVacancy.work_arrangement,
        salary_min_uzs: propVacancy.salary_min_uzs,
        salary_max_uzs: propVacancy.salary_max_uzs,
        suitable_for_disabilities: propVacancy.suitable_for_disabilities ?? null,
        workplace_adaptations: propVacancy.workplace_adaptations ?? null,
        required_skills: propVacancy.required_skills ?? null,
        experience_years_min: propVacancy.experience_years_min ?? null,
        status: propVacancy.status,
        created_at: propVacancy.created_at,
        org_name: propVacancy.org_name ?? null,
        org_region: propVacancy.org_region ?? null,
        org_logo: propVacancy.org_logo ?? null,
        org_website: null,
        org_industry: propVacancy.industry ?? null,
        org_description: null,
        pwd_friendly_score: propVacancy.org_pwd_score ?? null,
        org_verified: propVacancy.org_verified ?? false,
        total_pwd_employees: null,
        application_count: 0,
      });
      setLoading(false);
      return;
    }

    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await getVacancyById(id);
      if (cancelled) return;
      if (error) {
        toast.error(t('detail.apply_error', { defaultValue: 'Could not load this vacancy.' }));
      }
      if (data) setVacancy(data as unknown as VacancyDetail);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [id, propVacancy, t]);

  const handleApply = useCallback(async () => {
    if (!vacancy || !session) return;
    setApplying(true);
    const result = await applyToVacancy(vacancy.id, coverLetter || null);
    setApplying(false);

    if (result.outcome === 'applied') {
      setApplied(true);
      applyDialog.close();
      toast.success(t('detail.apply_success', { defaultValue: 'Your application was submitted successfully' }));
      return;
    }
    if (result.outcome === 'already_applied') {
      setApplied(true);
      applyDialog.close();
      toast.info(t('detail.apply_already', { defaultValue: 'You have already applied to this vacancy' }));
      return;
    }
    // error — keep the dialog open so the user can retry.
    toast.error(t('detail.apply_error', { defaultValue: 'Could not submit your application. Please try again.' }));
  }, [vacancy, session, coverLetter, applyDialog, t]);

  if (loading) return (
    <div className="flex items-center justify-center py-20" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" aria-hidden="true" />
      <span className="sr-only">{t('detail.loading', { defaultValue: 'Yuklanmoqda' })}</span>
    </div>
  );

  if (!vacancy) return (
    <div className="text-center py-20" role="alert">
      <Building2 className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-gray-900">{t('detail.not_found_title', { defaultValue: 'Vakansiya topilmadi' })}</h2>
      <Link to="/dashboard/employment">
        <Button variant="outline" className="mt-4">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('detail.back_to_vacancies', { defaultValue: 'Vakansiyalarga qaytish' })}
        </Button>
      </Link>
    </div>
  );

  const daysAgo = Math.floor((Date.now() - new Date(vacancy.created_at).getTime()) / 86_400_000);
  const postedText = daysAgo === 0
    ? t('today', { ns: 'common', defaultValue: 'Bugun' })
    : t('days_ago', { ns: 'common', count: daysAgo, defaultValue: `${daysAgo} kun oldin` });
  const hasAccessibilityInfo =
    (vacancy.suitable_for_disabilities?.length ?? 0) > 0 ||
    (vacancy.workplace_adaptations?.length ?? 0) > 0;

  return (
    <div className="space-y-6 max-w-4xl">
      <nav aria-label={t('detail.breadcrumb', { defaultValue: 'Vakansiyalar' })}>
        {onBack ? (
          <button onClick={onBack} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0050b3] transition-colors bg-transparent border-none cursor-pointer">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('detail.breadcrumb', { defaultValue: 'Vakansiyalar' })}
          </button>
        ) : (
          <Link to="/dashboard/employment" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0050b3] transition-colors">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('detail.breadcrumb', { defaultValue: 'Vakansiyalar' })}
          </Link>
        )}
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-8 text-white">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/20">{workLabel(vacancy.work_arrangement)}</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/20">{typeLabel(vacancy.employment_type)}</span>
              {vacancy.org_verified && <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-400/30 text-blue-100">✓ {t('detail.verified', { defaultValue: 'Tasdiqlangan' })}</span>}
            </div>
            <h1 className="text-3xl font-bold mb-2">{vacancy.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-emerald-100">
              {vacancy.org_name && <span className="flex items-center gap-1"><Building2 className="h-4 w-4" aria-hidden="true" />{vacancy.org_name}</span>}
              {vacancy.org_region && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden="true" />{vacancy.org_region}</span>}
              <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" aria-hidden="true" />{salaryText(vacancy.salary_min_uzs, vacancy.salary_max_uzs)}</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" />{postedText}</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 shrink-0 lg:min-w-[200px]">
            {applied ? (
              <Button size="lg" className="bg-green-600 hover:bg-green-700 w-full" disabled><CheckCircle className="h-5 w-5" aria-hidden="true" />{t('detail.applied', { defaultValue: 'Ariza yuborildi!' })}</Button>
            ) : (
              <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 w-full" onClick={applyDialog.open} disabled={!session}><Send className="h-5 w-5" aria-hidden="true" />{t('detail.apply', { defaultValue: 'Ariza berish' })}</Button>
            )}
            <p className="text-xs text-emerald-100">
              {t('detail.application_count', { count: vacancy.application_count, defaultValue: `${vacancy.application_count} ta ariza yuborilgan` })}
            </p>
          </div>
        </div>
      </div>

      {/* Description */}
      {vacancy.description_md && (
        <Card>
          <CardHeader><h2 className="text-lg font-semibold text-gray-900">{t('detail.about', { defaultValue: 'Vakansiya haqida' })}</h2></CardHeader>
          <CardContent><p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{vacancy.description_md}</p></CardContent>
        </Card>
      )}

      {/* Two-col: Responsibilities + Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vacancy.responsibilities && vacancy.responsibilities.length > 0 && (
          <Card>
            <CardHeader><h2 className="text-base font-semibold text-gray-900 flex items-center gap-2"><Briefcase className="h-4 w-4 text-[#0050b3]" aria-hidden="true" />{t('detail.responsibilities', { defaultValue: 'Vazifalar' })}</h2></CardHeader>
            <CardContent>
              <ul className="space-y-2">{vacancy.responsibilities.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="text-[#0050b3] mt-0.5" aria-hidden="true">•</span>{r}</li>
              ))}</ul>
            </CardContent>
          </Card>
        )}
        {vacancy.requirements && vacancy.requirements.length > 0 && (
          <Card>
            <CardHeader><h2 className="text-base font-semibold text-gray-900 flex items-center gap-2"><CheckCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />{t('detail.requirements', { defaultValue: 'Talablar' })}</h2></CardHeader>
            <CardContent>
              <ul className="space-y-2">{vacancy.requirements.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="text-amber-600 mt-0.5" aria-hidden="true">•</span>{r}</li>
              ))}</ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Accessibility — only real data; honest absent-state otherwise */}
      <Card>
        <CardHeader><h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Accessibility className="h-5 w-5 text-purple-700" aria-hidden="true" />{t('detail.accessibility', { defaultValue: 'Maxsus imkoniyatlar' })}</h2></CardHeader>
        <CardContent>
          {hasAccessibilityInfo ? (
            <div className="space-y-4">
              {vacancy.suitable_for_disabilities && vacancy.suitable_for_disabilities.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wider">{t('detail.suitable_disabilities', { defaultValue: 'Mos nogironlik turlari' })}</p>
                  <div className="flex flex-wrap gap-2">
                    {vacancy.suitable_for_disabilities.map((d) => (
                      <span key={d} className="px-3 py-1.5 text-sm bg-green-50 text-green-800 rounded-lg"><span aria-hidden="true">✓ </span>{disabilityLabel(d)}</span>
                    ))}
                  </div>
                </div>
              )}
              {vacancy.workplace_adaptations && vacancy.workplace_adaptations.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wider">{t('detail.workplace_adaptations', { defaultValue: 'Ish joyi moslashtirilishi' })}</p>
                  <div className="flex flex-wrap gap-2">
                    {vacancy.workplace_adaptations.map((a) => (
                      <span key={a} className="px-3 py-1.5 text-sm bg-blue-50 text-blue-800 rounded-lg flex items-center gap-1"><Wrench className="h-3 w-3" aria-hidden="true" />{a}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="flex items-start gap-2 text-sm text-gray-600">
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-gray-400" aria-hidden="true" />
              {t('detail.no_accessibility_info', { defaultValue: 'The employer has not provided specific accessibility information for this vacancy.' })}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Benefits */}
      {vacancy.benefits && vacancy.benefits.length > 0 && (
        <Card>
          <CardHeader><h2 className="text-base font-semibold text-gray-900 flex items-center gap-2"><Star className="h-4 w-4 text-amber-600" aria-hidden="true" />{t('detail.benefits', { defaultValue: 'Imtiyozlar' })}</h2></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {vacancy.benefits.map((b, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-700 bg-amber-50 rounded-lg p-2.5">
                  <Star className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />{b}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Org info */}
      {vacancy.org_name && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                {vacancy.org_logo ? <img src={vacancy.org_logo} alt="" className="w-full h-full object-cover rounded-xl" />
                : <Building2 className="h-7 w-7 text-gray-400" aria-hidden="true" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{vacancy.org_name}</h3>
                  {vacancy.org_verified && <Badge variant="info">✓ {t('detail.verified', { defaultValue: 'Tasdiqlangan' })}</Badge>}
                </div>
                <p className="text-sm text-gray-600">{[vacancy.org_industry, vacancy.org_region].filter(Boolean).join(' · ')}</p>
                {vacancy.pwd_friendly_score != null && (
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-gray-500">{t('detail.pwd_score', { defaultValue: 'PWD ball' })}:</span>
                    <span className="text-sm font-semibold text-green-700">{Number(vacancy.pwd_friendly_score).toFixed(1)}/5.0</span>
                  </div>
                )}
              </div>
              {vacancy.org_website && (
                <a href={vacancy.org_website} target="_blank" rel="noopener noreferrer" className="text-sm text-[#0050b3] hover:underline flex items-center gap-1">
                  <Globe className="h-4 w-4" aria-hidden="true" />{t('detail.website', { defaultValue: 'Sayt' })}
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Apply Dialog */}
      <Dialog isOpen={applyDialog.isOpen} onClose={applyDialog.close} title={t('detail.dialog_title', { defaultValue: 'Ariza berish' })} size="lg">
        <div className="space-y-4">
          <div className="bg-emerald-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900">{vacancy.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{vacancy.org_name} · {salaryText(vacancy.salary_min_uzs, vacancy.salary_max_uzs)}</p>
          </div>
          <Textarea
            label={t('detail.cover_letter_label', { defaultValue: 'Motivatsion xat (ixtiyoriy)' })}
            placeholder={t('detail.cover_letter_placeholder', { defaultValue: '' })}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={5}
          />
          <div className="flex gap-3">
            <Button onClick={handleApply} isLoading={applying} disabled={applying} className="flex-1"><Send className="h-4 w-4" aria-hidden="true" />{t('detail.submit', { defaultValue: 'Yuborish' })}</Button>
            <Button variant="outline" onClick={applyDialog.close} className="flex-1" disabled={applying}>{t('detail.cancel', { defaultValue: 'Bekor qilish' })}</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
