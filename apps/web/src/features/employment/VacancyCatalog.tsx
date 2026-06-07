import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, Filter, X, Briefcase, MapPin, Heart, Sparkles,
  Building2, Shield,
} from 'lucide-react';
import {
  listVacancies, formatSalary, getSavedVacancyIds, toggleSaveVacancy,
  WORK_LABELS, EMPLOYMENT_TYPE_LABELS, DISABILITY_LABELS,
  type Vacancy, type VacancyFilters,
} from './employmentApi';
import './employment.css';

interface Props {
  hasAssessment?: boolean;
  onBack: () => void;
  onSelectVacancy: (vacancy: Vacancy) => void;
  onStartAI?: () => void;
}

const ARRANGEMENT_OPTIONS = ['remote', 'hybrid', 'onsite'];
const TYPE_OPTIONS = ['full_time', 'part_time', 'contract', 'freelance', 'internship'];

export function VacancyCatalog({ hasAssessment, onBack, onSelectVacancy, onStartAI }: Props) {
  const { t } = useTranslation('employment');
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    const filters: VacancyFilters = { limit: 50 };
    if (search) filters.search = search;
    if (arrangement) filters.work_arrangement = arrangement;
    if (empType) filters.employment_type = empType;
    if (pwdOnly) filters.pwd_friendly = true;

    const [vacs, saved] = await Promise.all([
      listVacancies(filters),
      getSavedVacancyIds(),
    ]);
    setVacancies(vacs);
    setSavedIds(new Set(saved));
    setLoading(false);
  }, [search, arrangement, empType, pwdOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleSave = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const isNowSaved = await toggleSaveVacancy(id);
    setSavedIds(prev => {
      const next = new Set(prev);
      if (isNowSaved) next.add(id); else next.delete(id);
      return next;
    });
  };

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem('emp_hint_dismissed', String(Date.now()));
  };

  const daysAgo = (dateStr: string) => {
    const d = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
    return d === 0 ? t('today', { ns: 'common', defaultValue: 'Bugun' }) : t('days_ago', { ns: 'common', count: d, defaultValue: `${d} kun oldin` });
  };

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
              defaultValue: "AI yordamida sizga eng mos vakansiyalarni toping. Ataigi 5-10 daqiqada mutaxassisligingizga qarab tavsiyalar olasiz.",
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
          {hasActiveFilters && <span style={{ marginLeft: 4 }}>●</span>}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="emp-catalog__filters" role="group" aria-label={t('catalog.filters', { defaultValue: 'Filtrlar' })}>
          {/* Work arrangement */}
          {ARRANGEMENT_OPTIONS.map(key => (
            <button
              key={key}
              className={`emp-catalog__filter-chip ${arrangement === key ? 'emp-catalog__filter-chip--active' : ''}`}
              onClick={() => setArrangement(arrangement === key ? '' : key)}
            >
              {WORK_LABELS[key]?.icon} {WORK_LABELS[key]?.uz ?? key}
            </button>
          ))}

          <span style={{ width: '100%', height: 0 }} />

          {/* Employment type */}
          {TYPE_OPTIONS.map(key => (
            <button
              key={key}
              className={`emp-catalog__filter-chip ${empType === key ? 'emp-catalog__filter-chip--active' : ''}`}
              onClick={() => setEmpType(empType === key ? '' : key)}
            >
              {EMPLOYMENT_TYPE_LABELS[key] ?? key}
            </button>
          ))}

          <span style={{ width: '100%', height: 0 }} />

          {/* PWD toggle */}
          <button
            className={`emp-catalog__pwd-toggle ${pwdOnly ? 'emp-catalog__pwd-toggle--active' : ''}`}
            onClick={() => setPwdOnly(!pwdOnly)}
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
            {t('catalog.pwd_only', { defaultValue: 'Nogironlar uchun mos' })}
          </button>

          {hasActiveFilters && (
            <button
              className="emp-catalog__filter-chip"
              onClick={() => { setArrangement(''); setEmpType(''); setPwdOnly(false); }}
              style={{ color: '#ef4444' }}
            >
              <X className="h-3.5 w-3.5 inline" aria-hidden="true" />
              {t('catalog.clear_filters', { defaultValue: 'Tozalash' })}
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="emp-loading"><div className="emp-loading__spinner" /></div>
      ) : vacancies.length === 0 ? (
        <div className="emp-empty">
          <Briefcase className="emp-empty__icon" aria-hidden="true" />
          <p className="emp-empty__text">
            {t('catalog.no_results', { defaultValue: "Hech qanday vakansiya topilmadi. Filtrlarni o'zgartirib ko'ring." })}
          </p>
        </div>
      ) : (
        <div className="emp-catalog__grid">
          {vacancies.map(v => (
            <div
              key={v.id}
              className="emp-vcard"
              onClick={() => onSelectVacancy(v)}
              role="article"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onSelectVacancy(v)}
              aria-label={`${v.title} — ${v.org_name}`}
            >
              <div className="emp-vcard__top">
                <div className="emp-vcard__org-logo">
                  {v.org_logo ? (
                    <img src={v.org_logo} alt="" />
                  ) : (
                    (v.org_name ?? 'C')[0]
                  )}
                </div>
                <div className="emp-vcard__org-info">
                  <div className="emp-vcard__org-name">{v.org_name ?? '—'}</div>
                </div>
                {v.org_pwd_friendly && (
                  <span className="emp-vcard__pwd-badge">
                    <Shield className="h-3 w-3" aria-hidden="true" />
                    PWD
                  </span>
                )}
              </div>

              <div className="emp-vcard__title">{v.title}</div>

              <div className="emp-vcard__tags">
                {v.work_arrangement && (
                  <span className="emp-vcard__tag emp-vcard__tag--work">
                    {WORK_LABELS[v.work_arrangement]?.icon} {WORK_LABELS[v.work_arrangement]?.uz}
                  </span>
                )}
                <span className="emp-vcard__tag emp-vcard__tag--salary">
                  {formatSalary(v.salary_min_uzs, v.salary_max_uzs)} so'm
                </span>
                {v.employment_type && (
                  <span className="emp-vcard__tag emp-vcard__tag--type">
                    {EMPLOYMENT_TYPE_LABELS[v.employment_type] ?? v.employment_type}
                  </span>
                )}
              </div>

              {v.required_skills && v.required_skills.length > 0 && (
                <div className="emp-vcard__skills">
                  {v.required_skills.slice(0, 4).map(s => (
                    <span key={s} className="emp-vcard__skill">{s}</span>
                  ))}
                  {v.required_skills.length > 4 && (
                    <span className="emp-vcard__skill">+{v.required_skills.length - 4}</span>
                  )}
                </div>
              )}

              {v.suitable_for_disabilities && v.suitable_for_disabilities.length > 0 && (
                <div className="emp-vcard__disabilities">
                  {v.suitable_for_disabilities.map(d => (
                    <span key={d} className="emp-vcard__disability">
                      ✓ {DISABILITY_LABELS[d] ?? d}
                    </span>
                  ))}
                </div>
              )}

              <div className="emp-vcard__footer">
                <span>
                  <MapPin className="h-3 w-3 inline mr-1" aria-hidden="true" />
                  {v.org_region ?? '—'} · {daysAgo(v.created_at)}
                </span>
                <button
                  className={`emp-vcard__save-btn ${savedIds.has(v.id) ? 'emp-vcard__save-btn--saved' : ''}`}
                  onClick={e => handleSave(e, v.id)}
                  aria-label={savedIds.has(v.id) ? t('unsave', { defaultValue: "Saqlash bekor" }) : t('save', { defaultValue: 'Saqlash' })}
                >
                  <Heart className={`h-4 w-4 ${savedIds.has(v.id) ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
