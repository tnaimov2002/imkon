import { useTranslation } from 'react-i18next';
import {
  Wifi, WifiOff, RefreshCw, Download, HardDrive, Cloud, Check,
  AlertTriangle, Clock, Database, Smartphone, FileText, BookOpen,
  MapPin, Calendar, Activity, Shield, Settings,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { cn } from '@/lib/utils';
import { useState } from 'react';

/* ── Storage Stats ── */
function StorageCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <HardDrive className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Saqlash holati</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Qurilmadagi kesh va ma'lumotlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { label: 'Kurslar va materiallar', size: '12.4 MB', icon: BookOpen, synced: true },
            { label: 'Tibbiy hujjatlar', size: '8.2 MB', icon: FileText, synced: true },
            { label: 'Xaritalar va navigatsiya', size: '5.1 MB', icon: MapPin, synced: false },
            { label: 'Tadbirlar kalendarsi', size: '0.8 MB', icon: Calendar, synced: true },
            { label: "Sog'liq ma'lumotlari", size: '3.6 MB', icon: Activity, synced: true },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0" style={{ borderColor: 'var(--theme-border-light)' }}>
              <item.icon className="h-4 w-4" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <span className="flex-1 text-sm" style={{ color: 'var(--theme-text)' }}>{item.label}</span>
              <span className="text-xs font-mono" style={{ color: 'var(--theme-text-muted)' }}>{item.size}</span>
              {item.synced ? (
                <Badge variant="success" size="sm">
                  <Check className="h-3 w-3" /> Sinxron
                </Badge>
              ) : (
                <Badge variant="warning" size="sm">
                  <Clock className="h-3 w-3" /> Kutilmoqda
                </Badge>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
          <div className="flex justify-between text-xs mb-1">
            <span style={{ color: 'var(--theme-text-secondary)' }}>Ishlatilmoqda</span>
            <span style={{ color: 'var(--theme-text)' }}>30.1 MB / 100 MB</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--theme-border)' }}>
            <div className="h-full bg-blue-500 rounded-full" style={{ width: '30%' }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Pre-download Section ── */
function PreDownloadSection() {
  const [downloading, setDownloading] = useState<string | null>(null);

  const packages = [
    { id: 'education', name: "Ta'lim materiallari", size: '45 MB', desc: 'Barcha kurslar va quizlar', icon: '📚' },
    { id: 'health', name: "Sog'liq moduli", size: '20 MB', desc: 'Tibbiy ma\'lumotlar', icon: '🏥' },
    { id: 'maps', name: "Xaritalar", size: '15 MB', desc: 'Imkoniyatli joylar xaritasi', icon: '🗺️' },
    { id: 'docs', name: "Hujjat namunalari", size: '8 MB', desc: 'Jami 50+ namuna', icon: '📄' },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <Download className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Oldindan yuklash</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sayohat yoki internet bo'lmagan joylar uchun</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-3">
          {packages.map(pkg => (
            <div key={pkg.id} className="rounded-xl border p-4" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">{pkg.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{pkg.name}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{pkg.desc}</div>
                  <div className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{pkg.size}</div>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-3"
                onClick={() => { setDownloading(pkg.id); setTimeout(() => setDownloading(null), 2000); }}
                isLoading={downloading === pkg.id}
                disabled={downloading !== null}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {downloading === pkg.id ? 'Yuklanmoqda...' : 'Yuklash'}
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function OfflinePage() {
  const { isOnline, wasOffline, dismissReconnected } = useOfflineStatus();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <WifiOff className="h-7 w-7 text-orange-500" aria-hidden="true" />
          Oflayn rejim
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          Internet bo'lmaganda ham platformadan foydalaning
        </p>
      </div>

      {/* Connection Status */}
      <div className={cn('rounded-xl p-4 flex items-center gap-3', isOnline ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200')}>
        {isOnline ? (
          <>
            <Wifi className="h-5 w-5 text-green-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-green-800">Internet ulanish mavjud</p>
              <p className="text-xs text-green-600">Barcha ma'lumotlar sinxronlashtirilmoqda</p>
            </div>
            {wasOffline && (
              <Button variant="outline" onClick={dismissReconnected} className="ml-auto">
                <Check className="h-4 w-4" /> Tushundim
              </Button>
            )}
          </>
        ) : (
          <>
            <WifiOff className="h-5 w-5 text-orange-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-orange-800">Oflayn rejim</p>
              <p className="text-xs text-orange-600">Faqat saqlangan ma'lumotlar mavjud</p>
            </div>
          </>
        )}
      </div>

      {/* Sync Queue */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
              <RefreshCw className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Sinxronlash navbati</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Internet qaytganida avtomatik sinxronlanadi</p>
            </div>
            <Badge variant="success" size="sm" className="ml-auto">0 kutilmoqda</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Cloud className="h-10 w-10 text-gray-200 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>Barcha ma'lumotlar sinxron</p>
          </div>
        </CardContent>
      </Card>

      <StorageCard />
      <PreDownloadSection />

      {/* Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
              <Settings className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Oflayn sozlamalar</h2>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { label: 'Avtomatik kesh yangilash', desc: 'Wi-Fi da saqlangan sahifalarni yangilash', enabled: true },
              { label: 'Kam trafik rejimi', desc: 'Rasmlarni yuklamaydi, faqat matn', enabled: false },
              { label: 'Push bildirishnomalari', desc: 'Oflaynda saqlangan bildiruvlar', enabled: true },
            ].map((setting, i) => (
              <label key={i} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 cursor-pointer" style={{ color: 'var(--theme-text)' }}>
                <input type="checkbox" defaultChecked={setting.enabled} className="mt-1 accent-blue-600" />
                <div>
                  <div className="text-sm font-medium">{setting.label}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{setting.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
