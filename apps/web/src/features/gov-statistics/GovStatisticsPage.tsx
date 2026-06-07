import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart3, PieChart, TrendingUp, Users, MapPin, GraduationCap,
  Briefcase, Heart, Shield, Building2, ChevronRight, Calendar,
  Download, Eye, Filter, Search, AlertTriangle, CheckCircle2,
  Clock, FileText, Globe, Activity, ArrowUpRight, ArrowDownRight,
  Minus, Lock, UserCheck, Award, Sparkles, RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Dashboard Metrics ── */
const OVERVIEW_METRICS = [
  { label: "Jami ro'yxatdan o'tganlar", value: '24,567', change: '+12.3%', trend: 'up' as const, icon: Users, color: 'blue' },
  { label: "Faol foydalanuvchilar", value: '18,234', change: '+8.1%', trend: 'up' as const, icon: Activity, color: 'emerald' },
  { label: "Ish bilan ta'minlangan", value: '3,456', change: '+15.7%', trend: 'up' as const, icon: Briefcase, color: 'purple' },
  { label: "Tibbiy xizmat olgan", value: '12,890', change: '+5.2%', trend: 'up' as const, icon: Heart, color: 'rose' },
  { label: "Ta'lim kurslari", value: '8,912', change: '+22.0%', trend: 'up' as const, icon: GraduationCap, color: 'amber' },
  { label: "Viloyat qamrovi", value: '14/14', change: '100%', trend: 'neutral' as 'up' | 'down' | 'neutral', icon: MapPin, color: 'teal' },
];

/* ── Disability Distribution ── */
const DISABILITY_TYPES = [
  { type: "Ko'rish", count: 4521, percent: 18.4, color: '#3b82f6' },
  { type: "Eshitish", count: 3890, percent: 15.8, color: '#8b5cf6' },
  { type: "Harakatlanish", count: 6234, percent: 25.4, color: '#10b981' },
  { type: "Kognitiv", count: 3456, percent: 14.1, color: '#f59e0b' },
  { type: "Ruhiy", count: 2890, percent: 11.8, color: '#ef4444' },
  { type: "Boshqa", count: 3576, percent: 14.5, color: '#6b7280' },
];

/* ── Regional Data ── */
const REGIONAL_DATA = [
  { region: "Toshkent sh.", users: 5234, employed: 1234, education: 2890, health: 3456 },
  { region: "Toshkent v.", users: 3567, employed: 567, education: 1890, health: 2345 },
  { region: "Samarqand", users: 2890, employed: 456, education: 1567, health: 1890 },
  { region: "Buxoro", users: 1890, employed: 345, education: 978, health: 1234 },
  { region: "Farg'ona", users: 2345, employed: 456, education: 1234, health: 1567 },
  { region: "Andijon", users: 1890, employed: 345, education: 1089, health: 1345 },
  { region: "Namangan", users: 1567, employed: 234, education: 890, health: 1123 },
  { region: "Xorazm", users: 1234, employed: 234, education: 678, health: 890 },
  { region: "Qashqadaryo", users: 1123, employed: 198, education: 567, health: 789 },
  { region: "Surxondaryo", users: 890, employed: 156, education: 456, health: 678 },
  { region: "Jizzax", users: 678, employed: 123, education: 345, health: 567 },
  { region: "Sirdaryo", users: 567, employed: 98, education: 289, health: 456 },
  { region: "Navoiy", users: 456, employed: 89, education: 234, health: 345 },
  { region: "Qoraqalpog'iston", users: 1236, employed: 234, education: 678, health: 890 },
];

/* ── Reports ── */
const REPORTS = [
  { id: 'r1', title: "Oylik holat hisoboti — 2026 aprel", type: 'monthly', period: '2026-04', status: 'published' as const },
  { id: 'r2', title: "Choraklik tahlil — 2026 Q1", type: 'quarterly', period: '2026 Q1', status: 'published' as const },
  { id: 'r3', title: "Ish bilan band bo'lish tahlili", type: 'special', period: '2026-04', status: 'draft' as const },
  { id: 'r4', title: "Yillik holat hisoboti — 2025", type: 'annual', period: '2025', status: 'published' as const },
];

/* ── Opt-in Stats ── */
function UserOptInSection() {
  const [consentLevel, setConsentLevel] = useState('full_anonymized');

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Shield className="h-5 w-5 text-blue-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Statistik ishtirok</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ma'lumotlaringiz politikani yaxshilashga yordam beradi</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {[
            { key: 'none', label: 'Ishtirok etmayman', desc: "Ma'lumotlaringiz statistikaga kiritilmaydi", icon: '🚫', badge: 'Minimal' },
            { key: 'basic_demographics', label: "Asosiy demografiya", desc: "Faqat yosh, jins, viloyat, toifa — nomi yo'q", icon: '📊', badge: "Asosiy" },
            { key: 'full_anonymized', label: "To'liq anonim", desc: "Barcha ma'lumotlar anonim holda — siyosat uchun muhim", icon: '🔬', badge: "Tavsiya" },
            { key: 'identified_research', label: "Tadqiqot ishtiroki", desc: "Ilmiy tadqiqotlarga nom bilan ishtirok", icon: '🎓', badge: "Maxsus" },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setConsentLevel(opt.key)}
              className={cn('w-full p-3 rounded-xl border text-left transition-all',
                consentLevel === opt.key ? 'ring-2 ring-blue-400 border-blue-200' : ''
              )}
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{opt.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{opt.label}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{opt.desc}</div>
                </div>
                <Badge variant={opt.key === 'full_anonymized' ? 'success' : 'info'} size="sm">{opt.badge}</Badge>
                {consentLevel === opt.key && <CheckCircle2 className="h-5 w-5 text-blue-500 shrink-0" />}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="flex items-center gap-2 text-xs text-emerald-800">
            <Award className="h-4 w-4" />
            <span className="font-medium">Ma'lumot elchisi nishoni — statistikada ishtirok etganlar uchun maxsus nishon!</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Overview Dashboard ── */
function OverviewDashboard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><BarChart3 className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Umumiy ko'rsatkichlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>IMKON platformasi holati — joriy davr</p>
          </div>
          <Badge variant="info" size="sm" className="ml-auto">2026 aprel</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {OVERVIEW_METRICS.map((m, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-2">
                <m.icon className={`h-4 w-4 text-${m.color}-500`} style={{ color: m.color === 'blue' ? '#3b82f6' : m.color === 'emerald' ? '#10b981' : m.color === 'purple' ? '#8b5cf6' : m.color === 'rose' ? '#f43f5e' : m.color === 'amber' ? '#f59e0b' : '#14b8a6' }} />
                <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{m.label}</span>
              </div>
              <div className="font-bold text-xl" style={{ color: 'var(--theme-text)' }}>{m.value}</div>
              <div className={cn('text-xs flex items-center gap-1 mt-1',
                m.trend === 'up' ? 'text-emerald-600' : m.trend === 'down' ? 'text-red-500' : 'text-gray-500'
              )}>
                {m.trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : m.trend === 'down' ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                {m.change}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Disability Distribution ── */
function DisabilityDistribution() {
  const total = DISABILITY_TYPES.reduce((s, d) => s + d.count, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><PieChart className="h-5 w-5 text-purple-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Nogironlik toifalari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Platformadagi foydalanuvchilar taqsimoti</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {DISABILITY_TYPES.map(d => (
            <div key={d.type} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
              <span className="text-sm flex-1" style={{ color: 'var(--theme-text)' }}>{d.type}</span>
              <span className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{d.count.toLocaleString()}</span>
              <div className="w-24 h-2 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${d.percent}%`, backgroundColor: d.color }} />
              </div>
              <span className="text-xs w-12 text-right" style={{ color: 'var(--theme-text-muted)' }}>{d.percent}%</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--theme-border)' }}>
          <span className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>Jami</span>
          <span className="text-sm font-bold" style={{ color: 'var(--theme-text)' }}>{total.toLocaleString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Regional Table ── */
function RegionalTable() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-50"><MapPin className="h-5 w-5 text-teal-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Mintaqaviy statistika</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Viloyat va tuman bo'yicha ko'rsatkichlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--theme-border)' }}>
                <th className="text-left p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Viloyat</th>
                <th className="text-right p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Foydalanuvchilar</th>
                <th className="text-right p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Ish bilan band</th>
                <th className="text-right p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Ta'lim</th>
                <th className="text-right p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Sog'liq</th>
              </tr>
            </thead>
            <tbody>
              {REGIONAL_DATA.map(r => (
                <tr key={r.region} className="border-b hover:bg-gray-50/50" style={{ borderColor: 'var(--theme-border-light)' }}>
                  <td className="p-2 font-medium" style={{ color: 'var(--theme-text)' }}>{r.region}</td>
                  <td className="p-2 text-right" style={{ color: 'var(--theme-text-secondary)' }}>{r.users.toLocaleString()}</td>
                  <td className="p-2 text-right" style={{ color: 'var(--theme-text-secondary)' }}>{r.employed.toLocaleString()}</td>
                  <td className="p-2 text-right" style={{ color: 'var(--theme-text-secondary)' }}>{r.education.toLocaleString()}</td>
                  <td className="p-2 text-right" style={{ color: 'var(--theme-text-secondary)' }}>{r.health.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-bold" style={{ borderColor: 'var(--theme-border)' }}>
                <td className="p-2" style={{ color: 'var(--theme-text)' }}>Jami</td>
                <td className="p-2 text-right" style={{ color: 'var(--theme-text)' }}>{REGIONAL_DATA.reduce((s, r) => s + r.users, 0).toLocaleString()}</td>
                <td className="p-2 text-right" style={{ color: 'var(--theme-text)' }}>{REGIONAL_DATA.reduce((s, r) => s + r.employed, 0).toLocaleString()}</td>
                <td className="p-2 text-right" style={{ color: 'var(--theme-text)' }}>{REGIONAL_DATA.reduce((s, r) => s + r.education, 0).toLocaleString()}</td>
                <td className="p-2 text-right" style={{ color: 'var(--theme-text)' }}>{REGIONAL_DATA.reduce((s, r) => s + r.health, 0).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Reports Section ── */
function ReportsSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-50"><FileText className="h-5 w-5 text-amber-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hisobotlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Davlat organlari uchun muntazam tahliliy hisobotlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {REPORTS.map(report => (
            <div key={report.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center',
                report.type === 'monthly' ? 'bg-blue-100' : report.type === 'quarterly' ? 'bg-purple-100' : report.type === 'annual' ? 'bg-emerald-100' : 'bg-amber-100'
              )}>
                <FileText className={cn('h-5 w-5',
                  report.type === 'monthly' ? 'text-blue-600' : report.type === 'quarterly' ? 'text-purple-600' : report.type === 'annual' ? 'text-emerald-600' : 'text-amber-600'
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>{report.title}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {report.type === 'monthly' ? 'Oylik' : report.type === 'quarterly' ? 'Choraklik' : report.type === 'annual' ? 'Yillik' : 'Maxsus'} • {report.period}
                </div>
              </div>
              <Badge variant={report.status === 'published' ? 'success' : 'warning'} size="sm">
                {report.status === 'published' ? 'Nashr qilingan' : 'Qoralama'}
              </Badge>
              <Button variant="ghost" className="p-1.5 shrink-0"><Download className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Policy Impact Tracking ── */
function PolicyImpactTracking() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50"><TrendingUp className="h-5 w-5 text-indigo-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Siyosat ta'siri</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Davlat dasturlarining samaradorligi</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { policy: 'Nogironlar ish bilan bandligi dasturi', start: '2025-06', target: '+20% bandlik', actual: '+15.7%', status: 'progressing' as const, emoji: '💼' },
            { policy: "Inklyuziv ta'lim dasturi", start: '2025-09', target: "+30% ta'lim", actual: '+22.0%', status: 'progressing' as const, emoji: '🎓' },
            { policy: "Telemeditsina imkoniyatlari", start: '2026-01', target: '10,000 seans', actual: '12,890', status: 'exceeded' as const, emoji: '🏥' },
            { policy: "Raqamli xizmatlar kiritish", start: '2026-02', target: '100% qamrov', actual: '89%', status: 'progressing' as const, emoji: '📱' },
          ].map((p, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{p.emoji}</span>
                <span className="font-medium text-sm flex-1" style={{ color: 'var(--theme-text)' }}>{p.policy}</span>
                <Badge variant={p.status === 'exceeded' ? 'success' : 'warning'} size="sm">
                  {p.status === 'exceeded' ? "Oshib ketdi" : "Jarayonda"}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                <div>
                  <div style={{ color: 'var(--theme-text-muted)' }}>Maqsad</div>
                  <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{p.target}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--theme-text-muted)' }}>Hozirgi</div>
                  <div className="font-medium" style={{ color: p.status === 'exceeded' ? '#10b981' : 'var(--theme-text)' }}>{p.actual}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--theme-text-muted)' }}>Boshlangan</div>
                  <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{p.start}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function GovStatisticsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <BarChart3 className="h-7 w-7 text-emerald-600" />
          Davlat statistikasi
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          Anonim statistika va tahlillar — siyosatni yaxshilash uchun
        </p>
      </div>

      {/* Ethical Framework */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: '🔒', label: 'Anonim', desc: "Individual ma'lumot yo'q" },
          { icon: '✅', label: 'Rozilik', desc: "Foydalanuvchi ixtiyoriy" },
          { icon: '👁️', label: 'Shaffof', desc: "Nima ulashilganini ko'ring" },
          { icon: '🛡️', label: "Min 10 kishi", desc: "Kichik guruhlar yashiriladi" },
        ].map((p, i) => (
          <div key={i} className="p-3 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-xl">{p.icon}</span>
            <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{p.label}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{p.desc}</div>
          </div>
        ))}
      </div>

      {/* User Opt-in */}
      <UserOptInSection />

      {/* Overview Dashboard */}
      <OverviewDashboard />

      {/* Two Column: Distribution + Trends */}
      <div className="grid lg:grid-cols-2 gap-6">
        <DisabilityDistribution />
        <PolicyImpactTracking />
      </div>

      {/* Regional Table */}
      <RegionalTable />

      {/* Reports */}
      <ReportsSection />

      {/* Transparency */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Eye className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Shaffoflik hisoboti</p>
              <p>IMKON har yili shaffoflik hisobotini nashr etadi: jami eksport so'rovlari, tuzatish so'rovlari, o'chirish so'rovlari, xavfsizlik hodisalari va uchinchi tomon so'rovlari haqida. Bu hisobot hamma uchun ochiq.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
