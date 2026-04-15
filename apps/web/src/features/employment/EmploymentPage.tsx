import { useTranslation } from 'react-i18next';
import { Building2, Search, MapPin, Briefcase, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';

const MOCK_VACANCIES = [
  { id: '1', title: 'IT mutaxassis', company: 'TechUz', region: 'Toshkent', type: 'remote', salary: '5-8 mln', suitable: ['visual', 'hearing'], posted: '2 kun oldin' },
  { id: '2', title: 'Buxgalter', company: 'GreenBank', region: 'Toshkent', type: 'hybrid', salary: '4-6 mln', suitable: ['motor'], posted: '3 kun oldin' },
  { id: '3', title: 'Grafik dizayner', company: 'CreativeUz', region: 'Samarqand', type: 'remote', salary: '3-5 mln', suitable: ['hearing', 'motor'], posted: '1 hafta oldin' },
  { id: '4', title: "O'qituvchi (ingliz tili)", company: "Ta'lim markazi", region: 'Buxoro', type: 'onsite', salary: '3-4 mln', suitable: ['visual'], posted: '5 kun oldin' },
];

const WORK_TYPE_LABEL: Record<string, string> = {
  remote: '🏠 Masofaviy',
  hybrid: '🔄 Aralash',
  onsite: '🏢 Ofisda',
};

export function EmploymentPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Building2 className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.employment')}
        </h1>
        <p className="text-gray-500 mt-1">
          Nogironligi bo'lgan shaxslar uchun mos ish joylari
        </p>
      </div>

      <div className="max-w-xl">
        <Input label={t('search')} hideLabel placeholder="Vakansiya qidirish..." type="search" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MOCK_VACANCIES.map((v) => (
          <Card key={v.id} interactive>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="info">{WORK_TYPE_LABEL[v.type] ?? v.type}</Badge>
                <Badge variant="success">{v.salary} so'm</Badge>
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{v.title}</h2>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" /> {v.company}
                <span className="mx-1">·</span>
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {v.region}
              </p>
              <div className="flex flex-wrap gap-1 mt-3">
                {v.suitable.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 bg-green-50 text-green-700 rounded-full">
                    ✓ {s === 'visual' ? "Ko'rish" : s === 'hearing' ? 'Eshitish' : s === 'motor' ? 'Harakat' : s}
                  </span>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <span className="text-xs text-gray-400">{v.posted}</span>
              <div className="ml-auto">
                <Button variant="ghost" size="sm">
                  Batafsil <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
