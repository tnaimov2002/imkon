import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ScrollText, Heart, Shield, FileText, Users, Lock, Star,
  CheckCircle2, ChevronRight, Clock, Eye, Plus, Home, Globe,
  Calendar, Phone, Bookmark, Settings, Key, Sparkles,
  HeartHandshake, Scale, CloudSun, Flower2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Plan Sections ── */
const ESTATE_SECTIONS = [
  { key: 'will', title: 'Vasiyatnoma', emoji: '📜', desc: "Mol-mulk va xohishlaringizni rasmiylashtirish", steps: 11, isComplete: false, progress: 3 },
  { key: 'advance', title: 'Oldindan ko\'rsatmalar', emoji: '🏥', desc: "Tibbiy qaror qabul qilish — gapira olmasangiz", steps: 5, isComplete: false, progress: 0 },
  { key: 'trust', title: "Maxsus ehtiyoj trasti", emoji: '🛡️', desc: "Nogiron oila a'zolari uchun moliyaviy himoya", steps: 7, isComplete: false, progress: 0 },
  { key: 'digital', title: 'Raqamli meros', emoji: '💾', desc: "Onlayn hisoblar va raqamli aktivlar", steps: 4, isComplete: false, progress: 1 },
  { key: 'guardian', title: 'Vasiylik davomiyati', emoji: '👨‍👩‍👧', desc: "Qaramog'ingizdagilar uchun reja", steps: 5, isComplete: false, progress: 0 },
  { key: 'funeral', title: "Dafn marosimi", emoji: '🕊️', desc: "Xohishlaringiz — ixtiyoriy", steps: 4, isComplete: false, progress: 0 },
];

/* ── Will Steps ── */
const WILL_STEPS = [
  { num: 1, title: 'Kirish', desc: "Vasiyatnoma nima va nima uchun kerak", icon: '📖' },
  { num: 2, title: "Siz haqingizda", desc: 'Shaxsiy ma\'lumotlar', icon: '👤' },
  { num: 3, title: 'Oilangiz', desc: "Oila a'zolari va munosabatlar", icon: '👨‍👩‍👧‍👦' },
  { num: 4, title: 'Mol-mulkingiz', desc: "Ko'chmas mulk, bank, transport", icon: '🏠' },
  { num: 5, title: 'Xohishlaringiz', desc: "Kim nimani meros oladi", icon: '💝' },
  { num: 6, title: 'Maxsus holatlar', desc: "Nogiron oila a'zolari uchun qo'shimcha", icon: '♿' },
  { num: 7, title: 'Ijrochi', desc: "Vasiyatni kim amalga oshiradi", icon: '🤝' },
  { num: 8, title: 'Vasiylik', desc: "Voyaga yetmaganlar va qaramog'dagilar", icon: '👶' },
  { num: 9, title: 'Dafn xohishlari', desc: 'Ixtiyoriy — agar xohlasangiz', icon: '🕊️' },
  { num: 10, title: "Ko'rib chiqish", desc: 'Barcha qarorlarni tekshirish', icon: '✅' },
  { num: 11, title: 'Rasmiylashtirish', desc: 'Guvoh, notarius, saqlash', icon: '🔐' },
];

/* ── Grief Resources ── */
const GRIEF_RESOURCES = [
  { title: "24/7 ruhiy yordam liniyasi", type: 'Shoshilinch', contact: '1199', emoji: '📞', desc: "Tun-kunda ishlaydi — professional psixolog" },
  { title: "Qayg'u qo'llab-quvvatlash guruhi", type: 'Guruh', contact: 'Har shanba 16:00', emoji: '🤝', desc: "O'xshash tajriba — bir-biriga yordam" },
  { title: "Bolalar uchun qayg'u yordami", type: 'Maxsus', contact: 'Ro\'yxatdan o\'ting', emoji: '🧒', desc: "Yoshiga mos yondashuv va professional yordam" },
  { title: "Onlayn maslahat — psixolog", type: 'Individual', contact: 'Qo\'ng\'iroq qiling', emoji: '💬', desc: "Xususiy seansslar — nogironlarga qulay" },
];

/* ── Sensitive Section Intro ── */
function SensitiveIntro() {
  return (
    <div className="rounded-2xl p-5 border" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #faf5ff, #f5f3ff)' }}>
      <div className="flex items-start gap-3">
        <CloudSun className="h-6 w-6 text-purple-400 shrink-0" />
        <div>
          <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            Bu sahifa hayotning eng nozik mavzulariga bag'ishlangan. Hech qanday shoshilish yo'q.
            Saqlang, istalgan vaqtda qaytib keling. Siz tayyorligingizcha boshlang.
          </p>
          <p className="text-xs mt-2 italic" style={{ color: 'var(--theme-text-muted)' }}>
            "Tayyorgarlik ko'rish — sevganlaringizga eng katta muhabbat alomati." 💜
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export function EstatePlanningPage() {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #3b0764 0%, #581c87 40%, #7e22ce 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <ScrollText className="h-6 w-6 text-purple-300" />
          <Badge variant="info" size="sm" className="bg-purple-400/20 text-purple-200 border-purple-400/30">Meros rejasi</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Vasiyat va Meros Rejalashtirish</h1>
        <p className="text-purple-200 max-w-2xl text-sm">
          Oilangizning kelajagini tayyorlash — tinchlik va qadr-qimmat bilan.
          O'z vaqtingizda, o'z sur'atingizda. Saqlang, qaytib keling. Hech qanday bosim yo'q.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-purple-500 hover:bg-purple-600 text-white"><ScrollText className="h-4 w-4" /> Vasiyatnoma</Button>
          <Button variant="outline" className="border-purple-400/50 text-purple-200 hover:bg-purple-400/10"><Shield className="h-4 w-4" /> Tibbiy ko'rsatmalar</Button>
        </div>
      </div>

      {/* Sensitive Intro */}
      <SensitiveIntro />

      {/* Sections Overview */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <FileText className="h-5 w-5 text-purple-600" /> Reja bo'limlari
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ESTATE_SECTIONS.map(s => (
            <button key={s.key} onClick={() => setActiveSection(s.key === activeSection ? null : s.key)} className={cn('p-4 rounded-xl border text-left transition-all hover:shadow-md', activeSection === s.key ? 'ring-2 ring-purple-400 border-purple-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{s.emoji}</span>
              <h3 className="font-semibold text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{s.title}</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{s.desc}</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(s.progress / s.steps) * 100}%` }} />
                </div>
                <span className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>{s.progress}/{s.steps}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Will Creation Steps */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50"><ScrollText className="h-5 w-5 text-purple-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Vasiyatnoma yaratish</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Bosqichma-bosqich, yumshoq yo'l</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {WILL_STEPS.map((step, i) => (
              <div key={step.num} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: i < 3 ? 'var(--theme-surface-2)' : 'var(--theme-surface)' }}>
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0', i < 3 ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-400')}>
                  {i < 3 ? '✓' : step.num}
                </div>
                <span className="text-lg">{step.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{step.title}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{step.desc}</div>
                </div>
                {i === 3 && <Button className="text-xs shrink-0"><ChevronRight className="h-3.5 w-3.5" /> Davom etish</Button>}
                {i < 3 && <CheckCircle2 className="h-4 w-4 text-purple-500 shrink-0" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Advance Directives */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-blue-50"><Shield className="h-5 w-5 text-blue-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Oldindan tibbiy ko'rsatmalar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Gapira olmasangiz — xohishlaringiz ma'lum bo'lsin</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { icon: '📋', title: "Tirik vasiyat", desc: "Hayot oxiridagi tibbiy qarorlar — reanimatsiya, sun'iy hayot, palliativ parvarish" },
              { icon: '👩‍⚕️', title: "Tibbiy vakolat", desc: "Siz uchun kim qaror qabul qiladi — ishonchli shaxs" },
              { icon: '🏠', title: "Parvarish joyi", desc: "Uy yoki shifoxona — qaerda parvarish olishni xohlaysiz" },
              { icon: '🫀', title: "A'zo donorlik", desc: "Opt-in yoki opt-out — diniy mulohazalar bilan" },
            ].map((d, i) => (
              <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{d.icon}</span>
                <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{d.title}</div>
                <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{d.desc}</p>
                <Button variant="outline" className="w-full mt-2 text-xs">Boshlash</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Digital Legacy */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-cyan-50"><Key className="h-5 w-5 text-cyan-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Raqamli meros</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Onlayn hisoblar va raqamiy aktivlar nima bo'ladi?</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { platform: "IMKON hisob", action: "Xotira hisob qilib saqlash", emoji: '🌟', set: true },
              { platform: 'Ijtimoiy tarmoqlar', action: "Belgilanmagan", emoji: '📱', set: false },
              { platform: "Elektron pochta", action: "Belgilanmagan", emoji: '📧', set: false },
              { platform: 'Bulutli saqlash', action: 'Oilaga topshirish', emoji: '☁️', set: true },
              { platform: "Kriptovalyuta", action: "Belgilanmagan", emoji: '₿', set: false },
            ].map((d, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                <span className="text-lg">{d.emoji}</span>
                <div className="flex-1">
                  <div className="text-sm" style={{ color: 'var(--theme-text)' }}>{d.platform}</div>
                  <div className="text-xs" style={{ color: d.set ? '#059669' : 'var(--theme-text-muted)' }}>{d.action}</div>
                </div>
                {d.set ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Button variant="outline" className="text-xs">Sozlash</Button>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Special Needs Trust */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-amber-50"><Scale className="h-5 w-5 text-amber-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Maxsus ehtiyoj trasti</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Nogiron oila a'zolari uchun moliyaviy himoya</p></div></div></CardHeader>
        <CardContent>
          <div className="p-4 rounded-xl" style={{ background: 'var(--theme-surface-2)' }}>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              Maxsus ehtiyoj trasti oilangizning nogiron a'zosiga majburiy to'lovlar va chegirmalarni yo'qotmasdan moliyaviy ta'minot yaratishga imkon beradi. Bu — uzoq muddatli parvarish, kundalik ehtiyojlar va hayot sifatini saqlab qolish uchun eng muhim vosita.
            </p>
            <div className="grid sm:grid-cols-3 gap-2 mt-3">
              {[
                { icon: '🔒', label: "Himoyalangan mablag'", desc: "Davlat imtiyozlariga ta'sir qilmaydi" },
                { icon: '👨‍💼', label: "Professional boshqaruv", desc: "Ishonchli boshqaruvchi tayinlanadi" },
                { icon: '📈', label: "Uzoq muddatli", desc: "Butun hayot davomida ta'minot" },
              ].map((f, i) => (
                <div key={i} className="p-3 rounded-lg text-center" style={{ background: 'var(--theme-surface)' }}>
                  <span className="text-lg">{f.icon}</span>
                  <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{f.label}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{f.desc}</div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-3"><Plus className="h-4 w-4" /> Trast yaratishni boshlash</Button>
          </div>
        </CardContent>
      </Card>

      {/* Legal Review */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-indigo-50"><Scale className="h-5 w-5 text-indigo-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Huquqiy ko'rib chiqish</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Professional advokat tekstshiruvi</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { icon: '⚡', title: "Bepul ko'rib chiqish", desc: "Kam daromadli foydalanuvchilar uchun — IMKON hamkor advokatlar", price: 'Bepul' },
              { icon: '📋', title: "Standart ko'rib chiqish", desc: "Vasiyatnoma va oldindan ko'rsatmalar tekshiruvi", price: "500,000 so'm" },
              { icon: '🏛️', title: "To'liq reja", desc: "Barcha hujjatlar, trast, vakolat, vasiylik", price: "2,000,000 so'm" },
            ].map((p, i) => (
              <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-2xl">{p.icon}</span>
                <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{p.title}</div>
                <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{p.desc}</p>
                <div className="font-bold text-sm mt-2" style={{ color: p.price === 'Bepul' ? '#059669' : 'var(--theme-text)' }}>{p.price}</div>
                <Button variant="outline" className="w-full mt-2 text-xs">Tanlash</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grief Support */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-rose-50"><HeartHandshake className="h-5 w-5 text-rose-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Qayg'u yordami</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Yaqinlarini yo'qotganlar uchun — siz yolg'iz emassiz</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {GRIEF_RESOURCES.map((r, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{r.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{r.title}</div>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{r.desc}</p>
                </div>
                <Badge variant={r.type === 'Shoshilinch' ? 'error' : 'info'} size="sm">{r.type}</Badge>
                <div className="text-xs font-medium shrink-0" style={{ color: 'var(--theme-text)' }}>{r.contact}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cultural Sensitivity */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Flower2 className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Madaniy va diniy hurmat</p>
              <p>Bu modul islomiy meros huquqlarini to'liq hurmat qiladi. Fuqarolik qonunchiligi va shariatga mos variantlar taqdim etiladi. Har bir an'ana va e'tiqod qadrlanadi — dunyoviy yoki diniy yondashuv tanlash sizga bog'liq. Barcha ma'lumotlar eng yuqori maxfiylik darajasida saqlanadi.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
