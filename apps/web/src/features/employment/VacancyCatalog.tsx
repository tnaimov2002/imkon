import { useState, useEffect, useCallback, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, Filter, X, Briefcase, MapPin, Heart, Sparkles,
  Shield, AlertCircle, RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import {
  listVacancies, formatSalary, getSavedVacancyIds, toggleSaveVacancy,
  WORK_ARRANGEMENT_ICONS, WORK_ARRANGEMENT_KEYS, EMPLOYMENT_TYPE_KEYS,
  type Vacancy, type VacancyFilters,
} from './employmentApi';
import './employment.css';

interface Props {
  hasAssessment?: boolean;
  onBack: () => void;
  onSelectVacancy: (vacancy: Vacancy) => void;
  onStartAI?: () => void;
}

export function VacancyCatalog({ hasAssessment, onBack, onSelectVacancy, onStartAI }: Props) {
  const { t } = useTranslation('employment');
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [showHint, setShowHint] = useState(() => {
    if (hasAssessment) return false;
    const dismissed = localStorage.getItem('emp_hint_dismissed');
    if (dismissed) {
      const daysAgo = (Date.now() - parseInt(dismissed)) / 86_400_000;
      return daysAgo > 30;
    }
    return true;
  });

  // Filter state
  const [search, setSearch] = useState('');
  const [arrangement, setArrangement] = useState('');
  const [empType, setEmpType] = useState('');
  const [pwdOnly, setPwdOnly] = useState(false);

  const negotiable = t('salary.negotiable', { defaultValue: 'Kelishiladi' });
  const salaryUnit = t('salary.unit', { defaultValue: "so'm" });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const filters: VacancyFilters = { limit: 50 };
    if (search) filters.search = search;
    if (arrangement) filters.work_arrangement = arrangement;
    if (empType) filters.employment_type = empType;
    if (pwdOnly) filters.pwd_friendly = true;

    const [vacsRes, savedRes] = await Promise.all([
      listVacancies(filters),
      getSavedVacancyIds(),
    ]);

    if (vacsRes.error) {
      setError(vacsRes.error);
      setVacancies([]);
    } else {
      setVacancies(vacsRes.data ?? []);
    }
    // Saved IDs failing is non-fatal; just leave the set empty.
    setSavedIds(new Set(savedRes.data ?? []));
    setLoading(false);
  }, [search, arrangement, empType, pwdOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleSave = async (e: MouseEvent, id: string) => {
    e.stopPropagation();
    const wasSaved = savedIds.has(id);
    // Optimistic toggle
    setSavedIds(prev => {
      const next = new Set(prev);
      if (wasSaved) next.delete(id); else next.add(id);
      return next;
    });

    const { data, error: saveErr } = await toggleSaveVacancy(id);
    if (saveErr || data === null) {
      // Revert on failure
      setSavedIds(prev => {
        const next = new Set(prev);
        if (wasSaved) next.add(id); else next.delete(id);
        return next;
      });
      toast.error(t('catalog.save_error', { defaultValue: 'Could not update saved vacancies' }));
      return;
    }
    toast.success(
      data
        ? t('catalog.saved_toast', { defaultValue: 'Vacancy saved' })
        : t('catalog.unsaved_toast', { defaultValue: 'Removed from saved' }),
    );
  };

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem('emp_hint_dismissed', String(Date.now()));
  };

  const daysAgo = (dateStr: string) => {
    const d = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
    return d === 0 ? t('today', { ns: 'common', defaultValue: 'Bugun' }) : t('days_ago', { ns: 'common', count: d, defaultValue: `${d} kun oldin` });
  };

  const workLabel = (key: string) => t(`work_arrangement.${key}`, { defaultValue: key });
  const typeLabel = (key: string) => t(`employment_type.${key}`, { defaultValue: key });
  const disabilityLabel = (key: string) => t(`disability.${key}`, { defaultValue: key });

  const hasActiveFilters = !!arrangement || !!empType || pwdOnly;

  return (
    <div className="emp-catalog">
      {/* Top Bar */}
      <div className="emp-catalog__top-bar">
        <button className="emp-catalog__back" onClick={onBack} aria-label={t('back', { ns: 'common', defaultValue: 'Orqaga' })}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="emp-catalog__title">
          {hasAssessment
            ? t('catalog.title_recommended', { defaultValue: 'Sizga tavsiya etilgan vakansiyalar' })
            : t('catalog.title_all', { defaultValue: "Bo'sh ish o'rinlari" })}
        </h1>
      </div>

      {/* AI Hint Card (if no assessment) */}
      {showHint && !hasAssessment && onStartAI && (
        <div className="emp-catalog__hint" role="note">
          <Sparkles className="h-5 w-5 text-purple-600 flex-shrink-0" aria-hidden="true" />
          <span className="emp-catalog__hint-text">
            {t('catalog.hint_text', {
              defaultValue: "AI yordamida sizga eng mos vakansiyalarni toping. Atigi 5-10 daqiqada mutaxassisligingizga qarab tavsiyalar olasiz.",
            })}
          </span>
          <button className="emp-catalog__hint-action" onClick={onStartAI}>
            {t('catalog.hint_action', { defaultValue: "AI bilan boshlash" })}
          </button>
          <button className="emp-catalog__hint-dismiss" onClick={dismissHint} aria-label={t('dismiss', { ns: 'common', defaultValue: 'Yopish' })}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="emp-catalog__search-row">
        <input
          className="emp-catalog__search-input"
          placeholder={t('catalog.search_placeholder', { defaultValue: 'Vakansiya, kompaniya yoki ko\'nikma qidirish...' })}
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label={t('catalog.search_label', { defaultValue: 'Qidirish' })}
        />
        <button
          className={`emp-catalog__filter-btn ${hasActiveFilters ? 'emp-catalog__filter-btn--active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
        >
          <Filter className="h-4 w-4" aria-hidden="true" />
          {t('catalog.filters', { defaultValue: 'Filtrlar' })}
          {hasActiveFilters && <span style={{ marginLeft: 4 }} aria-hidden="true">●</span>}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="emp-catalog__filters" role="group" aria-label={t('catalog.filters', { defaultValue: 'Filtrlar' })}>
          {/* Work arrangement */}
          {WORK_ARRANGEMENT_KEYS.map(key => (
            <button
              key={key}
              className={`emp-catalog__filter-chip ${arrangement === key ? 'emp-catalog__filter-chip--active' : ''}`}
              onClick={() => setArrangement(arrangement === key ? '' : key)}
              aria-pressed={arrangement === key}
            >
              <span aria-hidden="true">{WORK_ARRANGEMENT_ICONS[key]}</span> {workLabel(key)}
            </button>
          ))}

          <span style={{ width: '100%', height: 0 }} />

          {/* Employment type */}
          {EMPLOYMENT_TYPE_KEYS.map(key => (
            <button
              key={key}
              className={`emp-catalog__filter-chip ${empType === key ? 'emp-catalog__filter-chip--active' : ''}`}
              onClick={() => setEmpType(empType === key ? '' : key)}
              aria-pressed={empType === key}
            >
              {typeLabel(key)}
            </button>
          ))}

          <span style={{ width: '100%', height: 0 }} />

          {/* PWD toggle */}
          <button
            className={`emp-catalog__pwd-toggle ${pwdOnly ? 'emp-catalog__pwd-toggle--active' : ''}`}
            onClick={() => setPwdOnly(!pwdOnly)}
            aria-pressed={pwdOnly}
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
            {t('catalog.pwd_only', { defaultValue: 'Nogironlar uchun mos' })}
          </button>

          {hasActiveFilters && (
            <button
              className="emp-catalog__filter-chip"
              onClick={() => { setArrangement(''); setEmpType(''); setPwdOnly(false); }}
              style={{ color: '#b00020' }}
            >
              <X className="h-3.5 w-3.5 inline" aria-hidden="true" />
              {t('catalog.clear_filters', { defaultValue: 'Tozalash' })}
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="emp-loading" role="status" aria-live="polite">
          <div className="emp-loading__spinner" />
          <span className="sr-only">{t('detail.loading', { defaultValue: 'Yuklanmoqda' })}</span>
        </div>
      ) : error ? (
        <div className="emp-empty" role="alert">
          <AlertCircle className="emp-empty__icon" aria-hidden="true" />
          <p className="emp-empty__text">
            {t('catalog.load_error', { defaultValue: 'Could not load vacancies. Please try again.' })}
          </p>
          <Button onClick={fetchData}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t('catalog.retry', { defaultValue: 'Try again' })}
          </Button>
        </div>
      ) : vacancies.length === 0 ? (
        <div className="emp-empty">
          <Briefcase className="emp-empty__icon" aria-hidden="true" />
          <p className="emp-empty__text">
            {t('catalog.no_results', { defaultValue: "Hech qanday vakansiya topilmadi. Filtrlarni o'zgartirib ko'ring." })}
          </p>
        </div>
      ) : (
        <ul className="emp-catalog__grid" aria-live="polite">
          {vacancies.map(v => (
            <li key={v.id} className="emp-vcard">
              <button
                type="button"
                className="emp-vcard__main"
                onClick={() => onSelectVacancy(v)}
                aria-label={t('catalog.open_vacancy', { title: v.title, org: v.org_name ?? '', defaultValue: `${v.title} — ${v.org_name}` })}
              >
                <span className="emp-vcard__top">
                  <span className="emp-vcard__org-logo">
                    {v.org_logo ? (
                      <img src={v.org_logo} alt="" />
                    ) : (
                      (v.org_name ?? 'C')[0]
                    )}
                  </span>
                  <span className="emp-vcard__org-info">
                    <span className="emp-vcard__org-name">{v.org_name ?? '—'}</span>
                  </span>
                  {v.org_pwd_friendly && (
                    <span className="emp-vcard__pwd-badge">
                      <Shield className="h-3 w-3" aria-hidden="true" />
                      PWD
                    </span>
                  )}
                </span>

                <span className="emp-vcard__title">{v.title}</span>

                <span className="emp-vcard__tags">
                  {v.work_arrangement && (
                    <span className="emp-vcard__tag emp-vcard__tag--work">
                      <span aria-hidden="true">{WORK_ARRANGEMENT_ICONS[v.work_arrangement]}</span> {workLabel(v.work_arrangement)}
                    </span>
                  )}
                  <span className="emp-vcard__tag emp-vcard__tag--salary">
                    {formatSalary(v.salary_min_uzs, v.salary_max_uzs, negotiable)}
                    {(v.salary_min_uzs || v.salary_max_uzs) ? ` ${salaryUnit}` : ''}
                  </span>
                  {v.employment_type && (
                    <span className="emp-vcard__tag emp-vcard__tag--type">
                      {typeLabel(v.employment_type)}
                    </span>
                  )}
                </span>

                {v.required_skills && v.required_skills.length > 0 && (
                  <span className="emp-vcard__skills">
                    {v.required_skills.slice(0, 4).map(s => (
                      <span key={s} className="emp-vcard__skill">{s}</span>
                    ))}
                    {v.required_skills.length > 4 && (
                      <span className="emp-vcard__skill">+{v.required_skills.length - 4}</span>
                    )}
                  </span>
                )}

                {v.suitable_for_disabilities && v.suitable_for_disabilities.length > 0 && (
                  <span className="emp-vcard__disabilities">
                    {v.suitable_for_disabilities.map(d => (
                      <span key={d} className="emp-vcard__disability">
                        <span aria-hidden="true">✓ </span>{disabilityLabel(d)}
                      </span>
                    ))}
                  </span>
                )}

                <span className="emp-vcard__footer">
                  <span>
                    <MapPin className="h-3 w-3 inline mr-1" aria-hidden="true" />
                    {v.org_region ?? '—'} · {daysAgo(v.created_at)}
                  </span>
                </span>
              </button>

              <button
                className={`emp-vcard__save-btn ${savedIds.has(v.id) ? 'emp-vcard__save-btn--saved' : ''}`}
                onClick={e => handleSave(e, v.id)}
                aria-pressed={savedIds.has(v.id)}
                aria-label={savedIds.has(v.id) ? t('catalog.unsave', { defaultValue: "Saqlash bekor" }) : t('catalog.save', { defaultValue: 'Saqlash' })}
              >
                <Heart className={`h-4 w-4 ${savedIds.has(v.id) ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
