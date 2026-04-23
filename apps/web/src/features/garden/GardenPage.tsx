import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Flower2, TreePine, Sun, Moon, Cloud, Droplets, Wind, Heart,
  Play, Pause, SkipForward, Volume2, VolumeX, Clock, Star,
  Users, Sparkles, Brain, Eye, Ear, Hand, Accessibility,
  ChevronRight, CheckCircle2, Timer, Leaf, Mountain, Waves,
  Sunrise, Sunset, CloudRain, Snowflake, Music, Headphones,
  Settings, Bookmark, Share2, Plus, RefreshCw, BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Environments ── */
const ENVIRONMENTS = [
  { id: 'e1', name: 'Samarqand Bog\'i', category: 'uzbek', emoji: '🕌', season: 'spring', desc: "Temuriylar bog'i — fontan shovqini, gul hidi", mood: 'peaceful', colors: ['#f0fdf4', '#dcfce7'] },
  { id: 'e2', name: "Registon oqshomi", category: 'uzbek', emoji: '🌅', season: 'summer', desc: "Quyosh botishi — ma'naviy tinchlik va ulug'vorlik", mood: 'spiritual', colors: ['#fef3c7', '#fde68a'] },
  { id: 'e3', name: "Buxoro hovlisi", category: 'uzbek', emoji: '🏡', season: 'autumn', desc: "Yopiq hovli — sukunat, xavfsizlik, iliqlik", mood: 'intimate', colors: ['#fef2f2', '#fce7f3'] },
  { id: 'e4', name: "Tyanshan tog'lari", category: 'nature', emoji: '🏔️', season: 'winter', desc: "Baland tog'lar — kenglik, erkinlik, havo", mood: 'majestic', colors: ['#eff6ff', '#dbeafe'] },
  { id: 'e5', name: "Amudaryo sohili", category: 'nature', emoji: '🌊', season: 'spring', desc: "Oqar suv — tinchlik, harakatlanish, hayot", mood: 'flowing', colors: ['#ecfeff', '#cffafe'] },
  { id: 'e6', name: "Chimgʼon o'rmoni", category: 'nature', emoji: '🌲', season: 'summer', desc: "Yashil daraxtzor — soyabon, qushlar, tabiat", mood: 'sheltered', colors: ['#f0fdf4', '#bbf7d0'] },
  { id: 'e7', name: "Suzuvchi orollar", category: 'abstract', emoji: '☁️', season: 'any', desc: "Og'irliksiz olamda suzish — xayol va tinchlik", mood: 'dreamy', colors: ['#f5f3ff', '#ede9fe'] },
  { id: 'e8', name: "Suv osti bog'i", category: 'abstract', emoji: '🐠', season: 'any', desc: "Moviy sukunat — chuqur nafas, osoyishtalik", mood: 'deep', colors: ['#eff6ff', '#bfdbfe'] },
  { id: 'e9', name: "Yulduzli osmon", category: 'abstract', emoji: '🌌', season: 'any', desc: "Cheksiz koinot — hayrat, kichiklik, kenglik", mood: 'wonder', colors: ['#1e1b4b', '#312e81'] },
  { id: 'e10', name: "Ertalabki tuman", category: 'abstract', emoji: '🌫️', season: 'any', desc: "Noaniq chegaralar — yumshoqlik, boshlash", mood: 'soft', colors: ['#f8fafc', '#f1f5f9'] },
];

/* ── Meditations ── */
const MEDITATIONS = [
  { id: 'm1', title: "Nafas olish — 4-7-8", category: 'breathing', duration: 300, level: 'beginner', emoji: '🌬️', desc: "Stressni kamaytirish uchun oddiy nafas texnikasi" },
  { id: 'm2', title: "Tana skaneri", category: 'mindfulness', duration: 600, level: 'intermediate', emoji: '🧘', desc: "Bosh dan oyoqqacha diqqatni yo'naltirish" },
  { id: 'm3', title: "Shifo nuri", category: 'visualization', duration: 900, level: 'beginner', emoji: '✨', desc: "Iliq nur tanangizda harakatlanadi — og'riq ketadi" },
  { id: 'm4', title: "O'ziga mehr", category: 'loving_kindness', duration: 600, level: 'beginner', emoji: '💕', desc: "O'zingizga sevgi va qabul qilish meditatsiyasi" },
  { id: 'm5', title: "Uxlash hikoyasi — Afandi", category: 'sleep', duration: 1200, level: 'beginner', emoji: '🌙', desc: "Nasriddin Afandi hikoyasi — tinch uxlash uchun" },
  { id: 'm6', title: "Og'riqni qabul qilish", category: 'pain', duration: 600, level: 'intermediate', emoji: '🩹', desc: "Surunkali og'riq bilan yashash — qabul qilish texnikasi" },
  { id: 'm7', title: "Xavfsiz joy", category: 'anxiety', duration: 300, level: 'beginner', emoji: '🏠', desc: "Xavotir paytida xavfsiz joy tasavvur qilish" },
  { id: 'm8', title: "Quyosh chiqishi", category: 'depression', duration: 600, level: 'beginner', emoji: '🌅', desc: "Qorong'ilikdan yorug'likka — umid meditatsiyasi" },
  { id: 'm9', title: "Yo'qotish va sevgi", category: 'grief', duration: 900, level: 'intermediate', emoji: '🕊️', desc: "Sevganlarga bag'ishlangan — xotira meditatsiyasi" },
  { id: 'm10', title: "Hozir va shu yer", category: 'mindfulness', duration: 180, level: 'beginner', emoji: '📍', desc: "3 daqiqalik tez qaytish — shu lahzaga diqqat" },
];

/* ── Personal Garden State ── */
const GARDEN_STATS = {
  plantsGrown: 34, totalMinutes: 1240, sessionsCompleted: 67,
  currentMood: 'calm' as const, streak: 12, lastVisited: '2 soat oldin',
};

const GARDEN_PLANTS = [
  { name: "Atirgul — Onam uchun", emoji: '🌹', grownAt: '2026-03-15', source: 'Meditatsiya', dedication: 'Onam Zarinaxon' },
  { name: "Chinor — Sabr daraxti", emoji: '🌳', grownAt: '2026-02-01', source: '30 kun ketma-ket', dedication: '' },
  { name: "Lola — Yangi boshlanish", emoji: '🌷', grownAt: '2026-04-10', source: 'Kayfiyat jurnali', dedication: '' },
  { name: "Rayhon — Shifobaxsh", emoji: '🌿', grownAt: '2026-04-20', source: 'Nafas mashqi', dedication: "Shifokorim uchun" },
];

/* ── Environment Card ── */
function EnvironmentCard({ env, onSelect }: { env: typeof ENVIRONMENTS[0]; onSelect: () => void }) {
  return (
    <button onClick={onSelect} className="p-4 rounded-2xl border text-left transition-all hover:shadow-lg group" style={{ borderColor: 'var(--theme-border)', background: `linear-gradient(135deg, ${env.colors[0]}, ${env.colors[1]})` }}>
      <span className="text-3xl group-hover:scale-110 transition-transform inline-block">{env.emoji}</span>
      <h3 className="font-semibold text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{env.name}</h3>
      <p className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{env.desc}</p>
      <div className="flex items-center gap-2 mt-2">
        <Badge variant="info" size="sm">{env.mood}</Badge>
      </div>
    </button>
  );
}

/* ── Meditation Player ── */
function MeditationPlayer({ meditation }: { meditation: typeof MEDITATIONS[0] | null }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [muted, setMuted] = useState(false);

  if (!meditation) return null;

  return (
    <div className="rounded-2xl p-4 border" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #f0fdf4, #ecfeff)' }}>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{meditation.emoji}</span>
        <div className="flex-1">
          <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{meditation.title}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{Math.floor(meditation.duration / 60)} daqiqa</div>
        </div>
        <button onClick={() => setMuted(!muted)} className="p-1.5 rounded-lg hover:bg-white/50">
          {muted ? <VolumeX className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} /> : <Volume2 className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} />}
        </button>
      </div>
      <div className="h-1.5 bg-white/50 rounded-full mb-3 overflow-hidden">
        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex items-center justify-center gap-4">
        <button className="p-2 rounded-full hover:bg-white/50"><SkipForward className="h-4 w-4 rotate-180" style={{ color: 'var(--theme-text-secondary)' }} /></button>
        <button onClick={() => setIsPlaying(!isPlaying)} className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg hover:bg-emerald-700">
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <button className="p-2 rounded-full hover:bg-white/50"><SkipForward className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} /></button>
      </div>
    </div>
  );
}

/* ── Personal Garden ── */
function PersonalGarden() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Leaf className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Mening Bog'im</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Har bir meditatsiya — yangi o'simlik. Bog'ingiz o'sib boradi.</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Garden Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { value: GARDEN_STATS.plantsGrown, label: "O'simliklar", emoji: '🌱' },
            { value: `${Math.floor(GARDEN_STATS.totalMinutes / 60)} soat`, label: "Meditatsiya", emoji: '🧘' },
            { value: `${GARDEN_STATS.streak} kun`, label: "Ketma-ket", emoji: '🔥' },
          ].map((s, i) => (
            <div key={i} className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
              <span className="text-lg">{s.emoji}</span>
              <div className="font-bold text-sm" style={{ color: 'var(--theme-text)' }}>{s.value}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Plant Collection */}
        <h3 className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--theme-text-muted)' }}>Ekilgan o'simliklar</h3>
        <div className="grid grid-cols-2 gap-2">
          {GARDEN_PLANTS.map((p, i) => (
            <div key={i} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl">{p.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{p.name}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{p.source}</div>
              {p.dedication && <div className="text-xs italic mt-1" style={{ color: 'var(--theme-text-secondary)' }}>💕 {p.dedication}</div>}
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full mt-3 text-xs"><Plus className="h-3.5 w-3.5" /> Yangi o'simlik ekish</Button>
      </CardContent>
    </Card>
  );
}

/* ── Group Sessions ── */
function GroupSessions() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><Users className="h-5 w-5 text-purple-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Guruh meditatsiyalari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Birgalikda meditatsiya — birga nafas oling</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { title: "Ertalabki tinchlik", time: 'Har kuni 07:00', participants: 23, facilitator: 'Malika ustoz', emoji: '🌅' },
            { title: "Tushlikdan keyin dam", time: 'Har kuni 13:00', participants: 15, facilitator: 'Ahmad ustoz', emoji: '☀️' },
            { title: "Kechki sukunat", time: 'Har kuni 21:00', participants: 31, facilitator: 'Zulfiya ustoz', emoji: '🌙' },
            { title: "Juma maxsus — Shukronlik", time: 'Juma 18:00', participants: 45, facilitator: 'Xurshid ustoz', emoji: '🙏' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl">{s.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{s.title}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.time} • {s.facilitator}</div>
              </div>
              <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}><Users className="h-3 w-3 inline" /> {s.participants}</div>
              <Button variant="outline" className="text-xs shrink-0">Qo'shilish</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Sensory Settings ── */
function SensorySettings() {
  const [activeMode, setActiveMode] = useState('default');
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Settings className="h-5 w-5 text-blue-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Sezgi sozlamalari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Tajribani o'zingizga moslang</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            { key: 'default', label: 'Standart', desc: "To'liq tajriba", icon: '🎯' },
            { key: 'autism', label: 'Autizm-qulay', desc: "Kam stimulyatsiya, oldindan aytilgan", icon: '🧩' },
            { key: 'adhd', label: 'ADHD-qulay', desc: "Qiziqarli, lekin tinchlantiruvchi", icon: '⚡' },
            { key: 'photophobia', label: "Yorug'lik sezgir", desc: "Qorong'iroq, yumshoqroq", icon: '🌚' },
            { key: 'anxiety', label: "Xavotir rejimi", desc: "Sekin harakatlar, kam element", icon: '🫂' },
            { key: 'sensory', label: "Sezgi qayta ishlash", desc: "To'liq moslashtirilgan", icon: '🎛️' },
          ].map(m => (
            <button key={m.key} onClick={() => setActiveMode(m.key)} className={cn('p-3 rounded-xl border text-left transition-all', activeMode === m.key ? 'ring-2 ring-emerald-400 border-emerald-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-lg">{m.icon}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{m.label}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{m.desc}</div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Mood Tracker ── */
function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const moods = [
    { value: 1, emoji: '😢', label: "Juda yomon" },
    { value: 2, emoji: '😔', label: 'Yomon' },
    { value: 3, emoji: '😐', label: "O'rtacha" },
    { value: 4, emoji: '🙂', label: 'Yaxshi' },
    { value: 5, emoji: '😊', label: "A'lo" },
  ];
  return (
    <div className="rounded-2xl p-4 border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <h3 className="font-medium text-sm mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
        <Heart className="h-4 w-4 text-rose-500" /> Hozirgi kayfiyatingiz?
      </h3>
      <div className="flex items-center justify-between">
        {moods.map(m => (
          <button key={m.value} onClick={() => setSelectedMood(m.value)} className={cn('flex flex-col items-center gap-1 p-2 rounded-xl transition-all', selectedMood === m.value ? 'bg-emerald-100 ring-2 ring-emerald-400' : 'hover:bg-gray-50')}>
            <span className={cn('text-2xl transition-transform', selectedMood === m.value ? 'scale-125' : '')}>{m.emoji}</span>
            <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Main Page ── */
export function GardenPage() {
  const { t } = useTranslation();
  const [selectedEnvironment, setSelectedEnvironment] = useState<typeof ENVIRONMENTS[0] | null>(null);
  const [selectedMeditation, setSelectedMeditation] = useState<typeof MEDITATIONS[0] | null>(null);
  const [envFilter, setEnvFilter] = useState('all');

  const filteredEnvs = envFilter === 'all' ? ENVIRONMENTS : ENVIRONMENTS.filter(e => e.category === envFilter);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Flower2 className="h-6 w-6 text-emerald-300" />
          <Badge variant="success" size="sm" className="bg-emerald-400/20 text-emerald-200 border-emerald-400/30">Shifo Makoni</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IMKON Bog'i</h1>
        <p className="text-emerald-200 max-w-2xl text-sm">
          Tinchlik va shifo uchun virtual makon. O'zbek bog' an'anasini raqamli dunyoda davom ettirish —
          meditatsiya, tabiat ovozlari va shaxsiy bog'ingizni o'stiring.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white"><Play className="h-4 w-4" /> Boshlash</Button>
          <Button variant="outline" className="border-emerald-400/50 text-emerald-200 hover:bg-emerald-400/10"><Headphones className="h-4 w-4" /> Meditatsiya</Button>
        </div>
      </div>

      {/* Mood Tracker */}
      <MoodTracker />

      {/* Now Playing */}
      {selectedMeditation && <MeditationPlayer meditation={selectedMeditation} />}

      {/* Environments */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Mountain className="h-5 w-5 text-emerald-600" /> Muhitlar
          </h2>
          <div className="flex gap-1">
            {[{ key: 'all', label: 'Barchasi' }, { key: 'uzbek', label: "O'zbek" }, { key: 'nature', label: 'Tabiat' }, { key: 'abstract', label: 'Abstrakt' }].map(f => (
              <button key={f.key} onClick={() => setEnvFilter(f.key)} className={cn('px-3 py-1 rounded-full text-xs font-medium', envFilter === f.key ? 'bg-emerald-600 text-white' : '')} style={envFilter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>{f.label}</button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredEnvs.map(env => (
            <EnvironmentCard key={env.id} env={env} onSelect={() => setSelectedEnvironment(env)} />
          ))}
        </div>
      </div>

      {/* Meditation Library */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-50"><Brain className="h-5 w-5 text-indigo-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Meditatsiya kutubxonasi</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>O'zbekcha audiolarli yo'naltirilgan mashqlar</p>
            </div>
            <Badge variant="info" size="sm" className="ml-auto">{MEDITATIONS.length} mashq</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {MEDITATIONS.map(m => (
              <button key={m.id} onClick={() => setSelectedMeditation(m)} className={cn('w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:shadow-sm', selectedMeditation?.id === m.id ? 'ring-2 ring-emerald-400 border-emerald-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{m.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{m.title}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{m.desc}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>{Math.floor(m.duration / 60)} daq</div>
                  <Badge variant={m.level === 'beginner' ? 'success' : 'info'} size="sm">{m.level === 'beginner' ? 'Oson' : "O'rta"}</Badge>
                </div>
                <Play className="h-4 w-4 text-emerald-500 shrink-0" />
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Personal Garden + Group */}
      <div className="grid lg:grid-cols-2 gap-6">
        <PersonalGarden />
        <GroupSessions />
      </div>

      {/* Sensory Settings */}
      <SensorySettings />

      {/* Accessibility */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Accessibility className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>To'liq qulay dizayn</p>
              <p>IMKON Bog'i barcha sensorlar uchun moslashtirilgan: ko'zi ojiz foydalanuvchilar uchun boy audio tavsiflar va fazoviy ovoz, kar foydalanuvchilar uchun vizual ritm va tebranish, harakat cheklanishlari uchun ovozli boshqaruv. Har bir inson bu yerda tinchlik topishi mumkin.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
