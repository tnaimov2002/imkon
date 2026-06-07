import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sparkles, Search, Briefcase, Clock,
  FileText, RefreshCw, AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getEmploymentStatus, type EmploymentStatus } from './employmentApi';
import { CvProfileDialog } from './CvProfileDialog';
import './employment.css';

interface Props {
  onStartAI: () => void;
  onSkipToCatalog: () => void;
}

export function EmploymentWelcomeScreen({ onStartAI, onSkipToCatalog }: Props) {
  const { t } = useTranslation('employment');
  const [status, setStatus] = useState<EmploymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cvOpen, setCvOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await getEmploymentStatus();
    if (err) {
      setError(err);
      setStatus(null);
    } else {
      setStatus(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="emp-loading" role="status" aria-label={t('detail.loading', { defaultValue: 'Yuklanmoqda' })}>
        <div className="emp-loading__spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="emp-empty" role="alert">
        <AlertCircle className="emp-empty__icon" aria-hidden="true" />
        <p className="emp-empty__text">
          {t('welcome.status_error', { defaultValue: 'Could not load your data. Please try again.' })}
        </p>
        <Button onClick={load}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {t('welcome.retry', { defaultValue: 'Try again' })}
        </Button>
      </div>
    );
  }

  // ─── Returning visitor ─────────────────────────
  if (status?.has_assessment || (status?.application_count ?? 0) > 0) {
    return (
      <>
        <div className="emp-returning">
          <div className="emp-returning__header">
            <h1 className="emp-welcome__title">
              {t('welcome.returning_title', { defaultValue: 'Ish joylari' })}
            </h1>
            <p className="emp-welcome__sub">
              {status?.assessment_results?.specialization
                ? t('welcome.returning_sub_with_spec', {
                    spec: status.assessment_results.specialization,
                    defaultValue: `Sizning mutaxassisligingiz: ${status.assessment_results.specialization}`,
                  })
                : t('welcome.returning_sub', { defaultValue: "Bo'sh ish o'rinlarini ko'rib chiqing" })}
            </p>
          </div>

          <div className="emp-returning__quick-stats">
            <div className="emp-stat-card">
              <div className="emp-stat-card__value">{status?.active_applications ?? 0}</div>
              <div className="emp-stat-card__label">
                {t('welcome.active_apps', { defaultValue: 'Faol arizalar' })}
              </div>
            </div>
            <div className="emp-stat-card">
              <div className="emp-stat-card__value">{status?.cv_count ?? 0}</div>
              <div className="emp-stat-card__label">
                {t('welcome.cv_count', { defaultValue: 'Rezyumelar' })}
              </div>
            </div>
            <div className="emp-stat-card">
              <div className="emp-stat-card__value">{status?.application_count ?? 0}</div>
              <div className="emp-stat-card__label">
                {t('welcome.total_apps', { defaultValue: 'Jami arizalar' })}
              </div>
            </div>
          </div>

          <div className="emp-returning__actions">
            <Button onClick={onSkipToCatalog}>
              <Search className="h-4 w-4" aria-hidden="true" />
              {t('welcome.browse_vacancies', { defaultValue: 'Vakansiyalarni ko\'rib chiqish' })}
            </Button>
            <Button variant="outline" onClick={onStartAI}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t('welcome.reassess', { defaultValue: 'Qaytadan baholash' })}
            </Button>
            <Button variant="outline" onClick={() => setCvOpen(true)}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t('welcome.update_cv', { defaultValue: 'Rezyumeni yangilash' })}
            </Button>
          </div>
        </div>
        <CvProfileDialog isOpen={cvOpen} onClose={() => setCvOpen(false)} onSaved={load} />
      </>
    );
  }

  // ─── First-time visitor ────────────────────────
  return (
    <div className="emp-welcome">
      <div className="emp-welcome__hero">
        <div className="emp-welcome__icon-wrap">
          <Briefcase aria-hidden="true" />
        </div>
        <h1 className="emp-welcome__title">
          {t('welcome.title', { defaultValue: 'Sizga mos ish joyini AI yordamida toping' })}
        </h1>
        <p className="emp-welcome__sub">
          {t('welcome.sub', {
            defaultValue: "Mutaxassisligingizni va ko'nikmalaringizni aytib bering — AI sizga eng mos bo'sh ish o'rinlarini topib beradi",
          })}
        </p>
      </div>

      {/* Dual CTA */}
      <div className="emp-welcome__cta-grid" role="group" aria-label={t('welcome.choose_path', { defaultValue: "Yo'lni tanlang" })}>
        <button
          className="emp-cta-card emp-cta-card--ai"
          onClick={onStartAI}
          aria-label={t('welcome.ai_option_title', { defaultValue: 'AI yordamida ish topish' })}
        >
          <div className="emp-cta-card__icon">
            <Sparkles aria-hidden="true" />
          </div>
          <div className="emp-cta-card__title">
            {t('welcome.ai_option_title', { defaultValue: 'AI yordamida ish topish' })}
          </div>
          <div className="emp-cta-card__sub">
            {t('welcome.ai_option_sub', {
              defaultValue: 'Mutaxassisligim haqida AI bilan suhbatlashaman (5-10 daqiqa)',
            })}
          </div>
        </button>

        <button
          className="emp-cta-card emp-cta-card--browse"
          onClick={onSkipToCatalog}
          aria-label={t('welcome.skip_option_title', { defaultValue: "O'zim izlayman" })}
        >
          <div className="emp-cta-card__icon">
            <Search aria-hidden="true" />
          </div>
          <div className="emp-cta-card__title">
            {t('welcome.skip_option_title', { defaultValue: "O'zim izlayman" })}
          </div>
          <div className="emp-cta-card__sub">
            {t('welcome.skip_option_sub', {
              defaultValue: "To'g'ridan-to'g'ri bo'sh ish o'rinlarini ko'rib chiqish",
            })}
          </div>
        </button>
      </div>

      {/* Process Steps */}
      <div className="emp-welcome__steps" aria-label={t('welcome.how_it_works', { defaultValue: 'Jarayon' })}>
        <div className="emp-welcome__steps-title">
          {t('welcome.how_it_works', { defaultValue: 'AI qanday ishlaydi?' })}
        </div>
        <div className="emp-step">
          <div className="emp-step__num">1</div>
          <div className="emp-step__text">
            {t('welcome.step1', {
              defaultValue: "AI siz bilan suhbatlashadi (mutaxassislik, ko'nikmalar, afzalliklar)",
            })}
          </div>
        </div>
        <div className="emp-step">
          <div className="emp-step__num">2</div>
          <div className="emp-step__text">
            {t('welcome.step2', {
              defaultValue: "AI analiz qiladi (qobiliyatlaringizga mos o'rinlarni tanlaydi)",
            })}
          </div>
        </div>
        <div className="emp-step">
          <div className="emp-step__num">3</div>
          <div className="emp-step__text">
            {t('welcome.step3', {
              defaultValue: "Ish o'rinlari va korxonalar ro'yxati (batafsil ma'lumot bilan)",
            })}
          </div>
        </div>
      </div>

      <p className="emp-welcome__helper">
        <Clock className="inline h-3.5 w-3.5 mr-1" aria-hidden="true" />
        {t('welcome.helper_text', {
          defaultValue: "Qaysi yo'lni tanlaysiz, istalgan paytda o'zgartirishingiz mumkin",
        })}
      </p>
    </div>
  );
}
