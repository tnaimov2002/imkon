/**
 * LegacyPlanningSection — estate / memorial / data-disposition planning is owned
 * by the Estate feature. Instead of dead "Add contact / Configure / Mark"
 * buttons that mutate nothing, this section honestly explains the three legacy
 * concerns and links in-app to /dashboard/estate where they are really managed.
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Scroll, UserPlus, Settings, FileText, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

interface LegacyItem {
  key: 'contact' | 'memorial' | 'disposition';
  icon: typeof UserPlus;
}

const ITEMS: LegacyItem[] = [
  { key: 'contact', icon: UserPlus },
  { key: 'memorial', icon: Settings },
  { key: 'disposition', icon: FileText },
];

export function LegacyPlanningSection({ headingId }: { headingId: string }) {
  const { t } = useTranslation('multi-account');

  return (
    <Card as="article">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100">
            <Scroll className="h-5 w-5 text-gray-600" aria-hidden="true" />
          </div>
          <div>
            <h2 id={headingId} className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>{t('legacy.title')}</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{t('legacy.subtitle')}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>{t('legacy.body')}</p>
        <ul className="space-y-3 list-none m-0 p-0 mb-4">
          {ITEMS.map(({ key, icon: Icon }) => (
            <li
              key={key}
              className="flex items-start gap-3 p-3 rounded-xl border"
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}
            >
              <Icon className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{t(`legacy.items.${key}.label`)}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{t(`legacy.items.${key}.desc`)}</div>
              </div>
            </li>
          ))}
        </ul>
        <Link
          to="/dashboard/estate"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#0050b3] underline-offset-4 hover:underline min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded"
        >
          {t('legacy.openEstate')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
