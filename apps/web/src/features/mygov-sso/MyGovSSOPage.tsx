import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Globe, Shield, Link2, Unlink, RefreshCw, CheckCircle2, Clock,
  FileText, ChevronRight, AlertTriangle, Lock, User, MapPin,
  Phone, Mail, Calendar, Building2, Award, Heart, Briefcase,
  ArrowRight, ExternalLink, Zap, Loader2, Settings, History,
  Eye, Ban, ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Government Services ── */
const GOV_SERVICES = [
  { id: 'disability_cert', name: 'Nogironlik toifasini olish', ministry: "Sog'liqni saqlash vazirligi", status: 'available', icon: '♿', desc: "Nogironlik guvohnomasini yangilash yoki yangi ariza berish" },
  { id: 'benefits', name: "Imtiyozlar va nafaqalar", ministry: "Mehnat vazirligi", status: 'available', icon: '💰', desc: "Ijtimoiy nafaqa, subsidiya, kompensatsiya" },
  { id: 'equipment', name: "Maxsus jihozlar so'rovi", ministry: "Sog'liqni saqlash vazirligi", status: 'available', icon: '🦽', desc: "Reabilitatsiya jihozlari va yordamchi texnologiyalar" },
  { id: 'healthcare', name: "Tibbiy dasturlar", ministry: "Sog'liqni saqlash vazirligi", status: 'available', icon: '🏥', desc: "Tibbiy yordamga kiritilish, davolash dasturlari" },
  { id: 'pension', name: "Pensiya boshqaruvi", ministry: "Moliya vazirligi", status: 'processing', icon: '🏦', desc: "Pensiya miqdorini tekshirish va boshqarish" },
  { id: 'housing', name: "Uy-joy subsidiyasi", ministry: "Qurilish vazirligi", status: 'available', icon: '🏠', desc: "Uy-joyga subsidiya va imtiyozli ipoteka" },
  { id: 'education', name: "Ta'lim grantilar", ministry: "Oliy ta'lim vazirligi", status: 'available', icon: '🎓', desc: "Ta'lim grantlari va stipendiya dasturlari" },
  { id: 'complaint', name: "Shikoyat yuborish", ministry: "Adliya vazirligi", status: 'available', icon: '📝', desc: "Kamsitish, kirish qiyinchiliklari haqida" },
];

/* ── Active Applications ── */
const ACTIVE_APPLICATIONS = [
  { id: 'a1', service: "Maxsus jihozlar so'rovi", reference: 'GOV-2026-04-1234', submittedAt: '2026-04-15', status: 'reviewing', lastUpdate: "Hujjatlar tekshirilmoqda" },
  { id: 'a2', service: "Tibbiy dastur", reference: 'GOV-2026-03-5678', submittedAt: '2026-03-22', status: 'approved', lastUpdate: "Tasdiqlandi — 28 aprelda qabul" },
];

/* ── Synced Data ── */
const SYNCED_FIELDS = [
  { field: "To'liq ism", source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: User },
  { field: "Tug'ilgan sana", source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: Calendar },
  { field: 'Manzil', source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: MapPin },
  { field: 'JSHSHIR', source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: Shield },
  { field: 'Nogironlik toifasi', source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: Award },
  { field: "Imtiyozlar holati", source: 'MyGov', lastSync: '2026-04-23', verified: true, icon: Heart },
];

/* ── SSO Connection Section ── */
function MyGovConnection() {
  const [isLinked, setIsLinked] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700">
            <Globe className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>MyGov.uz ulanishi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {isLinked ? "Hisobingiz rasmiy davlat portaliga ulangan" : "Davlat xizmatlari uchun ulaning"}
            </p>
          </div>
          <Badge variant={isLinked ? 'success' : 'warning'} size="sm" className="ml-auto">
            {isLinked ? '✓ Ulangan' : 'Ulanmagan'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLinked ? (
          <div className="space-y-4">
            {/* Connection Info */}
            <div className="p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #e8f4f8 100%)', border: '1px solid #d1e7f5' }}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>MyGov ID</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>••••••4567</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Ulangan sana</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>2026-01-15</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Oxirgi sinxronizatsiya</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>2026-04-23, 09:30</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Rozilik</div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>To'liq profilga</div>
                </div>
              </div>
            </div>

            {/* Synced Fields */}
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
                <ShieldCheck className="h-4 w-4 text-green-500" /> Sinxronlangan maydonlar
              </h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {SYNCED_FIELDS.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                    <f.icon className="h-4 w-4 text-blue-500" />
                    <span className="text-xs flex-1" style={{ color: 'var(--theme-text)' }}>{f.field}</span>
                    {f.verified && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button onClick={handleSync} disabled={syncing}>
                {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                {syncing ? 'Sinxronlanmoqda...' : 'Sinxronlash'}
              </Button>
              <Button variant="outline" onClick={() => setIsLinked(false)}>
                <Unlink className="h-4 w-4" /> Uzish
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mx-auto">
              <Globe className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>MyGov.uz bilan kirish</h3>
              <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                Bir bosish bilan autentifikatsiya va rasmiy ma'lumotlarni import qilish
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto">
              {[
                { icon: '⚡', label: 'Tez kirish' },
                { icon: '✅', label: 'Tasdiqlangan' },
                { icon: '🔒', label: 'Xavfsiz' },
              ].map((b, i) => (
                <div key={i} className="p-2 rounded-lg text-center" style={{ background: 'var(--theme-surface-2)' }}>
                  <span className="text-lg">{b.icon}</span>
                  <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{b.label}</div>
                </div>
              ))}
            </div>
            <Button onClick={() => setIsLinked(true)} className="px-8">
              <Globe className="h-4 w-4" /> MyGov bilan ulash
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Government Services Portal ── */
function GovernmentServicesPortal() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Building2 className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Davlat xizmatlari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Maxsus ehtiyojlarga oid xizmatlar — IMKON orqali</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {GOV_SERVICES.map(service => (
            <button
              key={service.id}
              onClick={() => setSelectedService(selectedService === service.id ? null : service.id)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors hover:shadow-sm"
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <span className="text-xl">{service.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{service.name}</div>
                <div className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>{service.ministry}</div>
              </div>
              <Badge variant={service.status === 'available' ? 'success' : 'warning'} size="sm">
                {service.status === 'available' ? 'Mavjud' : 'Jarayonda'}
              </Badge>
              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-text-muted)' }} />
            </button>
          ))}
        </div>

        {selectedService && (
          <div className="mt-4 p-4 rounded-xl border" style={{ borderColor: 'var(--theme-primary)', background: 'var(--theme-primary-light)' }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{GOV_SERVICES.find(s => s.id === selectedService)?.icon}</span>
              <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>
                {GOV_SERVICES.find(s => s.id === selectedService)?.name}
              </h3>
            </div>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
              {GOV_SERVICES.find(s => s.id === selectedService)?.desc}
            </p>
            <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
              <span>MyGov orqali ma'lumotlar avtomatik to'ldiriladi</span>
            </div>
            <Button><ArrowRight className="h-4 w-4" /> Ariza boshlash</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Active Government Applications ── */
function ActiveApplications() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-50"><Clock className="h-5 w-5 text-amber-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Faol arizalar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Davlat xizmatlariga yuborilgan arizalaringiz</p>
          </div>
          {ACTIVE_APPLICATIONS.length > 0 && (
            <Badge variant="info" size="sm" className="ml-auto">{ACTIVE_APPLICATIONS.length} ta</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {ACTIVE_APPLICATIONS.map(app => (
            <div key={app.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{app.service}</span>
                <Badge variant={app.status === 'approved' ? 'success' : 'warning'} size="sm" className="ml-auto">
                  {app.status === 'reviewing' ? "Ko'rib chiqilmoqda" : app.status === 'approved' ? 'Tasdiqlandi' : 'Jarayonda'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span style={{ color: 'var(--theme-text-muted)' }}>Referens: </span>
                  <span className="font-mono" style={{ color: 'var(--theme-text)' }}>{app.reference}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--theme-text-muted)' }}>Yuborildi: </span>
                  <span style={{ color: 'var(--theme-text)' }}>{app.submittedAt}</span>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                <History className="h-3 w-3" /> {app.lastUpdate}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function MyGovSSOPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Globe className="h-7 w-7 text-blue-600" />
          MyGov.uz integratsiyasi
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          Davlat xizmatlari, rasmiy autentifikatsiya va profil sinxronizatsiyasi
        </p>
      </div>

      {/* Benefits */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: '⚡', label: 'Tez kirish', desc: 'Bir bosish autentifikatsiya' },
          { icon: '✅', label: 'Tasdiqlangan profil', desc: "Rasmiy ma'lumotlar" },
          { icon: '📋', label: "Oldindan to'ldirilgan", desc: "Formalar avtomatik" },
          { icon: '🔒', label: 'Xavfsiz aloqa', desc: "TLS 1.3 shifrlash" },
        ].map((b, i) => (
          <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{b.icon}</span>
            <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{b.label}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{b.desc}</div>
          </div>
        ))}
      </div>

      {/* MyGov Connection */}
      <MyGovConnection />

      {/* Government Services */}
      <GovernmentServicesPortal />

      {/* Active Applications */}
      <ActiveApplications />

      {/* Accessibility Note */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Maxsus imkoniyatlar qo'llab-quvvatlashi</p>
              <p>IMKON davlat xizmatlarini to'liq qulay interfeysda taqdim etadi — ovozli nazorat, ekran o'qish, ishora tili tarjimasi va soddalashtirilgan til bilan. Davlat portallari to'liq qulay bo'lmasa ham, IMKON orqali barcha xizmatlar mavjud.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
