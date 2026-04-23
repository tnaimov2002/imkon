import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, Mic, Headphones, Play, Pause, Search, Filter,
  MapPin, Clock, Users, Heart, Star, ChevronRight, Share2,
  Bookmark, Volume2, Settings, AlertTriangle, Shield, Eye,
  User, Calendar, Globe, Award, Download, Upload, FileText,
  Sparkles, Brain, MessageSquare, Video, Camera, CheckCircle2,
  SkipForward, History, GraduationCap, Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Storytellers ── */
const STORYTELLERS = [
  {
    id: 's1', name: 'Xolida buvi', birthYear: 1942, region: 'Buxoro', languages: ["O'zbekcha", 'Ruscha'],
    disability: "Ko'rish — 1955 yildan beri", recordingsCount: 12, totalMinutes: 480,
    summary: "Sovet davri, ko'r bo'lgandan keyingi hayot, gilam to'qish san'ati, oila, sevgi", emoji: '👵',
    quote: "Ko'zlarim yopilganda — yuragim ochildi. 70 yillik qorong'lik meni yorug' qildi.",
    topics: ['Sovet davri', 'Hunarmandchilik', 'Oila', "Ko'rish yo'qotilishi"],
    isPublic: true, isPassed: false,
  },
  {
    id: 's2', name: 'Nosir bobo', birthYear: 1938, region: 'Samarqand', languages: ["O'zbekcha", 'Tojikcha'],
    disability: "Poliomielit — 1943 yildan", recordingsCount: 8, totalMinutes: 320,
    summary: "Urush davri, bolalar falaji, Samarqand tarixi, do'stlik, umid", emoji: '👴',
    quote: "Oyoqlarim yurmadi, lekin aqlim butun dunyoni kezdi. Kitob — mening oyog'im edi.",
    topics: ['Urush davri', "Poliomielit", "Ta'lim", 'Samarqand'],
    isPublic: true, isPassed: true,
  },
  {
    id: 's3', name: 'Munavvar opa', birthYear: 1950, region: "Farg'ona", languages: ["O'zbekcha"],
    disability: "Eshitish — tug'ma kar", recordingsCount: 6, totalMinutes: 180,
    summary: "Kar bo'lib o'sish, oila qurib, farzandlar tarbiyalash, ishora tili", emoji: '👩‍🦳',
    quote: "Ovozni eshitmayman, lekin yurakning tebranishini his qilaman. Jimijitilik — mening musiqam.",
    topics: ['Tug\'ma nogironlik', 'Oila', 'Ishora tili', "Farg'ona"],
    isPublic: true, isPassed: false,
  },
  {
    id: 's4', name: 'To\'lqin aka', birthYear: 1960, region: 'Toshkent', languages: ["O'zbekcha", 'Ruscha', 'Inglizcha'],
    disability: "Tana falaji — sport jarohati", recordingsCount: 15, totalMinutes: 600,
    summary: "Sport, jarohat, qayta boshlash, texnologiya, ish bilan bandlik, yosh avlod", emoji: '🧑‍🦽',
    quote: "Aravachada o'tiraman, lekin ruhim hech qanday devorni tanlamaydi. Erkinlik — aqlda.",
    topics: ['Sport', 'Qiyta intiqilasion', 'Texnologiya', "Ish"],
    isPublic: true, isPassed: false,
  },
];

/* ── Featured Recordings ── */
const FEATURED_RECORDINGS = [
  { id: 'r1', storytellerId: 's1', title: "Ko'r gilamchi hikoyasi — Bolalar davri", duration: 2400, topics: ['Bolalik', "Ko'rish yo'qotilishi"], plays: 1234, session: 1, excerpt: "Men 13 yoshda ko'zimni yo'qotdim. Dastlab dunyom qorong'i bo'ldi, keyin barmoqlarim ko'ra boshladi..." },
  { id: 'r2', storytellerId: 's2', title: "Urush va poliomielit — 1943", duration: 1800, topics: ['Urush', 'Kasallik'], plays: 890, session: 1, excerpt: "Urush yillari edi. Dori ham, doktor ham yo'q. Issiq tushdi, oyoqlarim harakatsiz qoldi..." },
  { id: 'r3', storytellerId: 's4', title: "Sportchidan aravachagacha", duration: 3600, topics: ['Sport', 'Jarohat'], plays: 2100, session: 1, excerpt: "Respublika chempioni edim. Bir lahzada hammasi o'zgardi. Lekin men o'zimni qaytadim..." },
  { id: 'r4', storytellerId: 's3', title: "Jimijitilikda o'sish — Kar bolaning dunyosi", duration: 1500, topics: ["Tug'ma nogironlik", 'Bolalik'], plays: 756, session: 1, excerpt: "Men hech qachon ovoz eshitmadim. Lekin men boshqacha eshitaman — ko'z bilan, yurak bilan..." },
  { id: 'r5', storytellerId: 's1', title: "Gilam to'qish san'ati — Barmoqlar ko'radi", duration: 2100, topics: ['Hunarmandchilik', 'San\'at'], plays: 1567, session: 5, excerpt: "Har bir tugun — bir so'z. Har bir rang — barmoqlarimda turli harorat. Ko'zim ko'rmaydi, lekin gilamim ko'radi..." },
];

/* ── Question Categories ── */
const QUESTION_CATEGORIES = [
  { key: 'childhood', label: 'Bolalik davri', emoji: '👶', count: 25 },
  { key: 'disability', label: 'Nogironlik yo\'li', emoji: '♿', count: 30 },
  { key: 'culture', label: 'Madaniyat', emoji: '🎭', count: 20 },
  { key: 'history', label: 'Tarixiy voqealar', emoji: '📜', count: 15 },
  { key: 'relationships', label: 'Munosabatlar', emoji: '❤️', count: 20 },
  { key: 'work', label: 'Ish va kasb', emoji: '💼', count: 15 },
  { key: 'wisdom', label: 'Donishmandlik', emoji: '🌟', count: 25 },
  { key: 'spiritual', label: "Ma'naviyat", emoji: '🕊️', count: 15 },
  { key: 'legacy', label: 'Meros', emoji: '📖', count: 20 },
];

/* ── Storyteller Card ── */
function StorytellerCard({ storyteller }: { storyteller: typeof STORYTELLERS[0] }) {
  return (
    <div className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-lg" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="h-20 relative" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)' }}>
        <div className="absolute -bottom-5 left-4 w-12 h-12 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-2xl" style={{ background: 'var(--theme-surface)' }}>{storyteller.emoji}</div>
        {storyteller.isPassed && <span className="absolute top-2 right-2 text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">🕊️ Marhum</span>}
      </div>
      <div className="pt-7 p-4">
        <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{storyteller.name}</h3>
        <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{storyteller.birthYear} y. • {storyteller.region}</p>
        <p className="text-xs italic my-2 line-clamp-2" style={{ color: 'var(--theme-text-secondary)' }}>"{storyteller.quote}"</p>
        <div className="flex flex-wrap gap-1 mb-2">
          {storyteller.topics.slice(0, 3).map(t => <Badge key={t} variant="info" size="sm">{t}</Badge>)}
        </div>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          <span><Mic className="h-3 w-3 inline" /> {storyteller.recordingsCount} yozuv</span>
          <span><Clock className="h-3 w-3 inline" /> {Math.floor(storyteller.totalMinutes / 60)} soat</span>
        </div>
        <Button variant="outline" className="w-full mt-3 text-xs"><Headphones className="h-3.5 w-3.5" /> Tinglash</Button>
      </div>
    </div>
  );
}

/* ── Recording Card ── */
function RecordingCard({ recording }: { recording: typeof FEATURED_RECORDINGS[0] }) {
  const storyteller = STORYTELLERS.find(s => s.id === recording.storytellerId);
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border transition-all hover:shadow-sm" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <button className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0 hover:bg-blue-200">
        <Play className="h-4 w-4 text-blue-600 ml-0.5" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{recording.title}</div>
        <div className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>{storyteller?.name} • {storyteller?.region}</div>
        <p className="text-xs italic line-clamp-2 mb-2" style={{ color: 'var(--theme-text-secondary)' }}>"{recording.excerpt}"</p>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          <span><Clock className="h-3 w-3 inline" /> {Math.floor(recording.duration / 60)} daq</span>
          <span><Headphones className="h-3 w-3 inline" /> {recording.plays.toLocaleString()}</span>
          {recording.topics.map(t => <Badge key={t} variant="info" size="sm">{t}</Badge>)}
        </div>
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button className="p-1.5 rounded-lg hover:bg-gray-100"><Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--theme-text-muted)' }} /></button>
        <button className="p-1.5 rounded-lg hover:bg-gray-100"><Share2 className="h-3.5 w-3.5" style={{ color: 'var(--theme-text-muted)' }} /></button>
      </div>
    </div>
  );
}

/* ── Record Your Story ── */
function RecordSection() {
  const [step, setStep] = useState(0);
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-50"><Mic className="h-5 w-5 text-red-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hikoyangizni yozib qoldiring</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sizning tajribangiz — kelajak uchun boylik</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1 mb-6">
          {['Tayyorgarlik', 'Sozlash', 'Suhbat', 'Tekshirish', 'Saqlash'].map((lbl, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', i <= step ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400')}>{i < step ? '✓' : i + 1}</div>
              <span className="text-xs hidden lg:block" style={{ color: i <= step ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}>{lbl}</span>
              {i < 4 && <div className={cn('flex-1 h-0.5 mx-0.5', i < step ? 'bg-blue-600' : 'bg-gray-200')} />}
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          {[
            { icon: '🎙️', title: "O'zingiz yozing", desc: "Qulay vaqtda, qulay joyda — savollar bilan yo'naltirilgan" },
            { icon: '🤝', title: "Ko'ngillichi yordamida", desc: "Texnik yordam va suhbat olib borish bilan" },
            { icon: '👨‍👩‍👧', title: "Oila bilan birga", desc: "Farzandlar yoki nevaralar bilan hikoya qoldirish" },
            { icon: '📱', title: "Telefon orqali", desc: "Oddiy telefon qo'ng'irog'i bilan — texnologiya shart emas" },
          ].map((opt, i) => (
            <button key={i} className="p-4 rounded-xl border text-left hover:shadow-md transition-shadow" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{opt.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{opt.title}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{opt.desc}</p>
            </button>
          ))}
        </div>

        <Button className="w-full"><Mic className="h-4 w-4" /> Yozishni boshlash</Button>
      </CardContent>
    </Card>
  );
}

/* ── Volunteer Program ── */
function VolunteerSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Users className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ko'ngilliylar dasturi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Keksa avlod hikoyalarini saqlab qolishga yordam bering</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-3 mb-4">
          {[
            { role: "Suhbatdosh", desc: "Keksalar bilan suhbat olib boring", icon: '🎤', volunteers: 23 },
            { role: "Texnik yordam", desc: "Yozish qurilmalarini sozlang", icon: '🔧', volunteers: 12 },
            { role: "Tarjimon", desc: "Yozuvlarni boshqa tillarga tarjima qiling", icon: '🌐', volunteers: 8 },
          ].map((r, i) => (
            <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{r.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{r.role}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{r.desc}</p>
              <div className="text-xs mt-2" style={{ color: 'var(--theme-text-secondary)' }}>{r.volunteers} ko'ngilli</div>
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full"><Plus className="h-4 w-4" /> Ko'ngilli bo'lish</Button>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function OralHistoryPage() {
  const { t } = useTranslation();
  const [browseFilter, setBrowseFilter] = useState('all');

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 40%, #1e40af 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-6 w-6 text-blue-300" />
          <Badge variant="info" size="sm" className="bg-blue-400/20 text-blue-200 border-blue-400/30">Og'zaki Tarix</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">AI Og'zaki Tarix Loyihasi</h1>
        <p className="text-blue-200 max-w-2xl text-sm">
          Nogiron keksalarning hayot hikoyalarini saqlab qolish — avlodlar o'tsa ham, donishmandlik qoladi.
          Har bir ovoz qadr-qimmatli. Har bir hikoya — yo'qolmas meros.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-blue-500 hover:bg-blue-600 text-white"><Headphones className="h-4 w-4" /> Tinglash</Button>
          <Button variant="outline" className="border-blue-400/50 text-blue-200 hover:bg-blue-400/10"><Mic className="h-4 w-4" /> Hikoya qoldirish</Button>
        </div>
      </div>

      {/* Impact Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { value: STORYTELLERS.length.toString(), label: 'Hikoyachilar', icon: '👥', color: '#2563eb' },
          { value: FEATURED_RECORDINGS.length + '+', label: 'Yozuvlar', icon: '🎙️', color: '#7c3aed' },
          { value: '26+ soat', label: 'Audio arxiv', icon: '📚', color: '#059669' },
          { value: '12', label: 'Viloyat', icon: '🗺️', color: '#d97706' },
        ].map((s, i) => (
          <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{s.icon}</span>
            <div className="font-bold text-xl mt-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Storytellers */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <User className="h-5 w-5 text-blue-600" /> Hikoyachilar
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STORYTELLERS.map(s => <StorytellerCard key={s.id} storyteller={s} />)}
        </div>
      </div>

      {/* Featured Recordings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50"><Headphones className="h-5 w-5 text-purple-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Tanlangan yozuvlar</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Eng ko'p tinglangan va tavsiya etilgan hikoyalar</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {FEATURED_RECORDINGS.map(r => <RecordingCard key={r.id} recording={r} />)}
          </div>
        </CardContent>
      </Card>

      {/* Question Categories */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50"><MessageSquare className="h-5 w-5 text-amber-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Savol kutubxonasi</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>AI yordamida yaratilgan suhbat savollari — 185+ ta</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {QUESTION_CATEGORIES.map(q => (
              <div key={q.key} className="p-3 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{q.emoji}</span>
                <div className="text-xs font-medium mt-1" style={{ color: 'var(--theme-text)' }}>{q.label}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{q.count} savol</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Record Your Story */}
      <RecordSection />

      {/* Volunteer */}
      <VolunteerSection />

      {/* AI Features */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-50"><Brain className="h-5 w-5 text-indigo-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>AI imkoniyatlari</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sun'iy intellekt bilan kuchaytirilgan</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { icon: '🎤', title: "Ovoz sifatini oshirish", desc: "Shovqinni tozalash, aniqlikni oshirish, tezlikni moslash" },
              { icon: '📝', title: "4 tilda transkripsiya", desc: "O'zbekcha (lotin + kiril), ruscha, inglizcha — real vaqtda" },
              { icon: '📋', title: "Avtomatik xulosa", desc: "Hayot voqealari, mavzular, iqtiboslar — AI tahlili" },
              { icon: '🔍', title: "Aqlli qidiruv", desc: "Mavzu, davr, hudud, nogironlik turi bo'yicha qidirish" },
            ].map((f, i) => (
              <div key={i} className="p-4 rounded-xl border flex items-start gap-3" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{f.icon}</span>
                <div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{f.title}</div>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Ethics Notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Axloqiy tamoyillar</p>
              <p>Har bir hikoya — hikoyachining mulkidir. Ko'p bosqichli rozilik tizimi, istalgan vaqtda bekor qilish imkoniyati, oilaning huquqlari himoyalangan. Hech qachon siyosiy maqsadlarda ishlatilmaydi. Hikoyachi vafotidan keyin — uning istaklari hurmat qilinadi.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
