import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle, Shield, Phone, MapPin, Bell, Users, Heart,
  CheckCircle2, Clock, Radio, Siren, Zap, Thermometer, Droplets,
  Home, FileText, Plus, ChevronRight, Navigation, Wifi, WifiOff,
  Volume2, Eye, PhoneCall, ShieldAlert, Star, Activity, CloudRain,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Current Alerts ── */
const ALERTS = [
  { id: 'a1', type: 'weather', severity: 'watch' as 'warning' | 'watch' | 'advisory', title: "Kuchli issiqlik — 40°C+", region: 'Toshkent', activeFrom: '2026-04-23', emoji: '🌡️', guidance: "Salqin joyda bo'ling, suv iching, dorilaringizni sovuq saqlang" },
  { id: 'a2', type: 'infrastructure', severity: 'advisory' as 'warning' | 'watch' | 'advisory', title: "Suv ta'minoti — rejalashtirilgan uzilish", region: "Samarqand, Urgut tumani", activeFrom: '2026-04-25', emoji: '🚰', guidance: "25-aprel soat 8-14 oralig'ida suv uziladi. Zaxira suv tayyorlang." },
];

/* ── Emergency Plan Status ── */
const PLAN_STATUS = {
  completed: 5, total: 7, lastReviewed: '2026-03-15',
  sections: [
    { name: 'Shaxsiy ma\'lumotlar', done: true },
    { name: 'Favqulodda aloqalar', done: true },
    { name: 'Tibbiy ma\'lumotlar', done: true },
    { name: 'Evakuatsiya rejasi', done: true },
    { name: 'Boshpana rejasi', done: true },
    { name: 'Favqulodda to\'plam', done: false },
    { name: 'Muhim hujjatlar', done: false },
  ],
};

/* ── Shelters ── */
const SHELTERS = [
  { id: 's1', name: "Toshkent 1-chi boshpana", type: 'Umumiy', capacity: 500, current: 0, distance: '2.3 km', a11y: ['wheelchair', 'sensory', 'medical'], status: 'ready' as const },
  { id: 's2', name: "Chilonzor sport majmuasi", type: 'Sport zali', capacity: 200, current: 0, distance: '4.1 km', a11y: ['wheelchair', 'medical'], status: 'ready' as const },
  { id: 's3', name: "Sergeli maktab #45", type: 'Maktab', capacity: 300, current: 0, distance: '7.5 km', a11y: ['wheelchair'], status: 'ready' as const },
];

/* ── Volunteer Network ── */
const VOLUNTEERS = [
  { id: 'v1', name: 'Sardor A.', role: "Birinchi yordam", distance: '0.8 km', skills: ['Tibbiy', "Aravachada ko'tarish"], available: true, emoji: '🏥' },
  { id: 'v2', name: 'Zulfiya M.', role: "Ishora tili tarjimoni", distance: '1.2 km', skills: ['Ishora tili', 'Ruhiy yordam'], available: true, emoji: '🤟' },
  { id: 'v3', name: 'Rustam K.', role: 'Transport', distance: '0.5 km', skills: ["Moslashtirilgan transport", "Ko'chish yordami"], available: true, emoji: '🚗' },
];

/* ── Emergency Contacts ── */
const EMERGENCY_CONTACTS = [
  { number: '103', label: 'Tez tibbiy yordam', emoji: '🚑' },
  { number: '102', label: 'Militsiya', emoji: '🚔' },
  { number: '101', label: "O't o'chirish", emoji: '🚒' },
  { number: '1050', label: 'FVV (Favqulodda)', emoji: '🆘' },
];

/* ── Help Beacon ── */
function HelpBeacon() {
  const [active, setActive] = useState(false);
  return (
    <Card>
      <CardContent className="py-6">
        <div className="text-center">
          <button onClick={() => setActive(!active)} className={cn('w-24 h-24 rounded-full mx-auto flex items-center justify-center text-white font-bold text-lg shadow-xl transition-all', active ? 'bg-red-600 animate-pulse scale-110' : 'bg-red-500 hover:bg-red-600 hover:scale-105')} aria-label="Favqulodda yordam chaqirish">
            <Siren className="h-10 w-10" />
          </button>
          <p className="font-semibold mt-3" style={{ color: active ? '#dc2626' : 'var(--theme-text)' }}>
            {active ? '🔴 YORDAM CHAQIRILDI — Joylashuvingiz yuborildi' : 'Favqulodda Yordam Tugmasi'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
            {active ? 'Yaqindagi ko\'ngillilarga va oila a\'zolaringizga xabar berildi' : 'Bosing — joylashuvingiz va ma\'lumotlaringiz yaqinlarga yuboriladi'}
          </p>
          {active && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {EMERGENCY_CONTACTS.map(c => (
                <a key={c.number} href={`tel:${c.number}`} className="flex items-center gap-2 p-2 rounded-lg bg-red-50 text-red-700 text-sm font-medium">
                  <span>{c.emoji}</span> {c.number} — {c.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function CrisisResponsePage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero  */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #7f1d1d 0%, #991b1b 40%, #dc2626 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className="h-6 w-6 text-red-300" />
          <Badge variant="error" size="sm" className="bg-red-400/20 text-red-200 border-red-400/30">Favqulodda</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Inqiroz Javob Tarmog'i</h1>
        <p className="text-red-200 max-w-2xl text-sm">
          Favqulodda holatlarga tayyorgarlik va javob berish — nogironlar uchun maxsus.
          Shaxsiy reja, ogohlantirish tizimi, ko'ngilliylar, va boshpanalar.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-red-500 hover:bg-red-600 text-white"><FileText className="h-4 w-4" /> Mening rejam</Button>
          <Button variant="outline" className="border-red-400/50 text-red-200 hover:bg-red-400/10"><Bell className="h-4 w-4" /> Ogohlantirishlar</Button>
        </div>
      </div>

      {/* Help Beacon */}
      <HelpBeacon />

      {/* Active Alerts */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-amber-50"><Bell className="h-5 w-5 text-amber-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Joriy ogohlantirishlar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hududingizdagi faol ogohlantirishlar</p></div></div></CardHeader>
        <CardContent>
          {ALERTS.length === 0 ? (
            <div className="text-center py-6"><span className="text-3xl">✅</span><p className="mt-2 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hozircha faol ogohlantirish yo'q</p></div>
          ) : (
            <div className="space-y-3">
              {ALERTS.map(a => (
                <div key={a.id} className="p-4 rounded-xl border" style={{ borderColor: a.severity === 'warning' ? '#ef4444' : a.severity === 'watch' ? '#f59e0b' : 'var(--theme-border)', background: a.severity === 'warning' ? '#fef2f2' : a.severity === 'watch' ? '#fffbeb' : 'var(--theme-surface)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{a.emoji}</span>
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{a.title}</h3>
                    <Badge variant={a.severity === 'warning' ? 'error' : a.severity === 'watch' ? 'warning' : 'info'} size="sm">
                      {a.severity === 'warning' ? 'Ogohlantirish' : a.severity === 'watch' ? 'Kuzatuv' : 'Ma\'lumot'}
                    </Badge>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{a.region} • {a.activeFrom}</p>
                  <p className="text-xs mt-1 p-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.03)', color: 'var(--theme-text-secondary)' }}>💡 {a.guidance}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Emergency Plan */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-blue-50"><FileText className="h-5 w-5 text-blue-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Shaxsiy favqulodda rejam</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>AI yordamida yaratilgan — sizga maxsus</p></div><Badge variant={PLAN_STATUS.completed === PLAN_STATUS.total ? 'success' : 'warning'} size="sm" className="ml-auto">{PLAN_STATUS.completed}/{PLAN_STATUS.total}</Badge></div></CardHeader>
        <CardContent>
          <div className="space-y-2 mb-4">
            {PLAN_STATUS.sections.map((s, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                {s.done ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                <span className="text-sm" style={{ color: s.done ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}>{s.name}</span>
                {!s.done && <Button variant="outline" className="ml-auto text-xs">To'ldirish</Button>}
              </div>
            ))}
          </div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Oxirgi ko'rib chiqish: {PLAN_STATUS.lastReviewed}</div>
        </CardContent>
      </Card>

      {/* Emergency Kit */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-orange-50"><Zap className="h-5 w-5 text-orange-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Favqulodda to'plam</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sizning ehtiyojlaringizga moslashtirilgan ro'yxat</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              { item: "Dorilar — 2 haftalik zaxira", checked: true, emoji: '💊' },
              { item: "Tibbiy jihozlar (zaryad qurilmasi)", checked: true, emoji: '🔋' },
              { item: 'Suv — 3 kun uchun', checked: false, emoji: '💧' },
              { item: "Hujjatlar nusxalari (pasport, VTEK)", checked: true, emoji: '📄' },
              { item: "Yordamchi qurilmalar (zaxira)", checked: false, emoji: '♿' },
              { item: "Aloqa qurilmasi (zaxira telefon)", checked: true, emoji: '📱' },
              { item: "Birinchi yordam to'plami", checked: false, emoji: '🩹' },
              { item: "Chiroq va batareyalar", checked: true, emoji: '🔦' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                {item.checked ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300 shrink-0" />}
                <span className="text-sm" style={{ color: 'var(--theme-text)' }}>{item.emoji} {item.item}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Shelters */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-green-50"><Home className="h-5 w-5 text-green-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Qulay boshpanalar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Yaqiningizdagi nogironlarga qulay boshpanalar</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {SHELTERS.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-lg">🏛️</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{s.name}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.type} • {s.distance} • Sig'imi: {s.capacity}</div>
                  <div className="flex gap-1 mt-1">{s.a11y.map(a => <Badge key={a} variant="info" size="sm">{a === 'wheelchair' ? '♿' : a === 'sensory' ? '🧩' : '🏥'} {a === 'wheelchair' ? 'Aravach' : a === 'sensory' ? 'Sezgi' : 'Tibbiy'}</Badge>)}</div>
                </div>
                <Badge variant="success" size="sm">Tayyor</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Volunteers */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-purple-50"><Users className="h-5 w-5 text-purple-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Yaqindagi ko'ngilliylar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Tayyorlangan ko'ngilliylar — tez yordam</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {VOLUNTEERS.map(v => (
              <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{v.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{v.name} — {v.role}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{v.distance} • {v.skills.join(', ')}</div>
                </div>
                <Badge variant={v.available ? 'success' : 'default'} size="sm">{v.available ? '✅ Tayyor' : '⏳ Band'}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Note */}
      <Card><CardContent className="py-4"><div className="flex items-start gap-3"><Shield className="h-5 w-5 text-red-500 shrink-0 mt-0.5" /><div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}><p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Hayot saqlovchi infrastruktura</p><p>Nogironlar ofatlarda 2-4 marta ko'proq zarar ko'radi. IMKON bu modulni FVV (Favqulodda vaziyatlar vazirligi) hamkorligida yaratmoqda. Shaxsiy rejangiz — qutqaruvchilar uchun muhim ma'lumot manbai.</p></div></div></CardContent></Card>
    </div>
  );
}
