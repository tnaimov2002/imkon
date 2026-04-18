import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Building2, Search, MapPin, Briefcase, ArrowRight, Clock,
  Filter, Loader2, DollarSign, Users, Star,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { supabase } from '@/lib/supabase';

interface Vacancy {
  id: string;
  title: string;
  employment_type: string;
  work_arrangement: string;
  salary_min_uzs: number | null;
  salary_max_uzs: number | null;
  suitable_for_disabilities: string[] | null;
  required_skills: string[] | null;
  created_at: string;
  org_name: string | null;
  org_region: string | null;
  org_logo: string | null;
  org_industry: string | null;
  pwd_friendly_score: number | null;
  org_verified: boolean;
  application_count: number;
}

const WORK_LABEL: Record<string, string> = { remote: '🏠 Masofaviy', hybrid: '🔄 Aralash', onsite: '🏢 Ofisda' };
const DISABILITY_LABEL: Record<string, string> = { visual: "Ko'rish", hearing: 'Eshitish', motor: 'Harakat', cognitive: 'Bilish', speech: "So'zlash" };

function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return 'Kelishiladi';
  const fmt = (n: number) => (n / 1_000_000).toFixed(0) + ' mln';
  if (min && max) return `${fmt(min)}–${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `${fmt(max!)} gacha`;
}

export function EmploymentPage() {
  const { t } = useTranslation();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterWork, setFilterWork] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchVacancies = useCallback(async () => {
    setLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)('list_vacancies', {
        p_work_arrangement: filterWork || null,
        p_search: searchQuery || null,
        p_limit: 20,
        p_offset: 0,
      });
      if (!error && Array.isArray(data)) setVacancies(data as Vacancy[]);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filterWork, searchQuery]);

  useEffect(() => { fetchVacancies(); }, [fetchVacancies]);

  useEffect(() => {
    const t = setTimeout(fetchVacancies, 300);
    return () => clearTimeout(t);
  }, [searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = {
    total: vacancies.length,
    remote: vacancies.filter((v) => v.work_arrangement === 'remote').length,
    verified: vacancies.filter((v) => v.org_verified).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Building2 className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('modules.employment')}
          </h1>
          <p className="text-gray-500 mt-1">Nogironligi bo'lgan shaxslar uchun mos ish joylari</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
          <Filter className="h-4 w-4" aria-hidden="true" />{t('filter')}
        </Button>
      </div>

      {/* Search */}
      <div className="max-w-xl">
        <Input label={t('search')} hideLabel placeholder="Vakansiya qidirish..." type="search"
          value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-xl">
          <div className="w-48">
            <Select label="Ish turi" value={filterWork} onChange={(e) => setFilterWork(e.target.value)}
              options={[
                { value: '', label: 'Barchasi' },
                { value: 'remote', label: '🏠 Masofaviy' },
                { value: 'hybrid', label: '🔄 Aralash' },
                { value: 'onsite', label: '🏢 Ofisda' },
              ]} />
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Ochiq vakansiyalar', value: String(stats.total), icon: Briefcase },
          { label: 'Masofaviy', value: String(stats.remote), icon: () => <span>🏠</span> },
          { label: 'Tasdiqlangan', value: String(stats.verified), icon: Star },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <div className="text-2xl font-bold text-[#0050b3]">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Vacancy list */}
      {loading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 text-[#0050b3] animate-spin" /></div>
      ) : vacancies.length === 0 ? (
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 mx-auto text-gray-300 mb-4" aria-hidden="true" />
          <p className="text-gray-500">Hech qanday vakansiya topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {vacancies.map((v) => {
            const daysAgo = Math.floor((Date.now() - new Date(v.created_at).getTime()) / 86_400_000);
            return (
              <Link key={v.id} to={`/dashboard/employment/${v.id}`} className="group">
                <Card interactive className="h-full">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge variant="info">{WORK_LABEL[v.work_arrangement] ?? v.work_arrangement}</Badge>
                      <Badge variant="success">{formatSalary(v.salary_min_uzs, v.salary_max_uzs)} so'm</Badge>
                      {v.org_verified && <Badge variant="warning">✓</Badge>}
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 group-hover:text-[#0050b3] transition-colors">{v.title}</h2>
                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />{v.org_name ?? 'Noma\'lum'}
                      <span className="mx-1">·</span>
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />{v.org_region ?? '—'}
                    </p>
                    {v.suitable_for_disabilities && v.suitable_for_disabilities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {v.suitable_for_disabilities.map((s) => (
                          <span key={s} className="text-xs px-2 py-0.5 bg-green-50 text-green-700 rounded-full">
                            ✓ {DISABILITY_LABEL[s] ?? s}
                          </span>
                        ))}
                      </div>
                    )}
                    {v.required_skills && v.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {v.required_skills.slice(0, 3).map((s) => (
                          <span key={s} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{s}</span>
                        ))}
                        {v.required_skills.length > 3 && <span className="text-xs text-gray-400">+{v.required_skills.length - 3}</span>}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter>
                    <span className="text-xs text-gray-400">{daysAgo === 0 ? 'Bugun' : `${daysAgo} kun oldin`}</span>
                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-xs text-gray-400">{v.application_count} ariza</span>
                      <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-[#0050b3] transition-colors" aria-hidden="true" />
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
