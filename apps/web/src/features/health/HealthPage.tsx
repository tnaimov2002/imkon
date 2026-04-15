import { useTranslation } from 'react-i18next';
import { HeartPulse, FileText, Video, MapPin, Pill } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function HealthPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <HeartPulse className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
          {t('modules.health')}
        </h1>
        <p className="text-gray-500 mt-1">
          Tibbiy hujjatlar, VTEK tahlili va telemeditsina
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-red-50 rounded-xl mb-4">
              <FileText className="h-7 w-7 text-red-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">VTEK tahlili</h2>
            <p className="text-sm text-gray-500 mt-1">
              AI yordamida VTEK hujjatlaringizni tahlil qiling
            </p>
            <Button className="mt-4" variant="outline">
              Hujjat yuklash
            </Button>
          </CardContent>
        </Card>

        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-xl mb-4">
              <Video className="h-7 w-7 text-blue-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Telemeditsina</h2>
            <p className="text-sm text-gray-500 mt-1">
              Shifokor bilan onlayn uchrashuvni rejalashtiring
            </p>
            <Button className="mt-4" variant="outline">
              Uchrashuvni belgilash
            </Button>
          </CardContent>
        </Card>

        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-green-50 rounded-xl mb-4">
              <MapPin className="h-7 w-7 text-green-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Tibbiy muassasalar</h2>
            <p className="text-sm text-gray-500 mt-1">
              Sizga eng yaqin va qulay shifoxonalar
            </p>
            <Button className="mt-4" variant="outline">
              Xaritada ko'rish
            </Button>
          </CardContent>
        </Card>

        <Card interactive>
          <CardContent className="pt-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-amber-50 rounded-xl mb-4">
              <Pill className="h-7 w-7 text-amber-600" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Dori-darmonlar</h2>
            <p className="text-sm text-gray-500 mt-1">
              Davlat subsidiyasidagi dorilar ro'yxati
            </p>
            <Button className="mt-4" variant="outline">
              Ro'yxatni ko'rish
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
