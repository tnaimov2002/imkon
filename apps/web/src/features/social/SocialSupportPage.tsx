import { useTranslation } from 'react-i18next';
import { Users, HandHeart, Scale, Heart, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function SocialSupportPage() {
  const { t } = useTranslation();

  const sections = [
    { icon: HandHeart, title: "Ko'ngilli yordam", desc: "Ko'ngillilardan yordam so'rash yoki ko'ngilli bo'lish", color: 'text-amber-600 bg-amber-50', btn: "So'rov yuborish" },
    { icon: Heart, title: "Xayriya kampaniyalar", desc: "Moliyaviy yordam olish yoki homiylik qilish", color: 'text-red-600 bg-red-50', btn: "Kampaniyalarni ko'rish" },
    { icon: Scale, title: "Huquqiy maslahat", desc: "Bepul huquqiy konsultatsiya olish", color: 'text-blue-600 bg-blue-50', btn: "Savol yuborish" },
    { icon: MessageSquare, title: "Jamiyat forumi", desc: "Tajriba almashish va qo'llab-quvvatlash", color: 'text-green-600 bg-green-50', btn: "Forumga kirish" },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Users className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.social')}
        </h1>
        <p className="text-gray-500 mt-1">
          Ko'ngillilar, xayriya va huquqiy yordam
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map(({ icon: Icon, title, desc, color, btn }) => (
          <Card key={title} interactive>
            <CardContent className="pt-6 text-center">
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 ${color}`}>
                <Icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-500 mt-1">{desc}</p>
              <Button className="mt-4" variant="outline">{btn}</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
