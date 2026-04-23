import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Headphones, Mic, Play, Pause, SkipForward, Volume2, VolumeX,
  Clock, Star, Users, Heart, Download, Share2, Bookmark,
  Search, Filter, ChevronRight, Plus, TrendingUp, BarChart3,
  Radio, Music, Settings, Eye, Award, Globe, Sparkles,
  MessageSquare, Video, Calendar, Rss, ArrowRight,
  DollarSign, Upload, Accessibility, CheckCircle2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Podcast Shows ── */
const SHOWS = [
  {
    id: 'sh1', title: 'IMKON Hikoyalari', host: 'Malika Usmanova', category: 'stories',
    emoji: '📖', episodes: 45, subscribers: 3200, rating: 4.9, isOriginal: true,
    desc: "Har hafta — nogiron insonning hayot hikoyasi. Quvonch, kurash va g'alaba.",
    frequency: 'Haftalik', language: "O'zbekcha",
  },
  {
    id: 'sh2', title: "Huquqlar So'ati", host: 'Javlon Qodirov', category: 'rights',
    emoji: '⚖️', episodes: 24, subscribers: 1800, rating: 4.7, isOriginal: true,
    desc: "Nogironlar huquqlari — qonunchilik yangiliklari va ekspert tahlillari.",
    frequency: 'Oylik', language: "O'zbekcha, Ruscha",
  },
  {
    id: 'sh3', title: "Sog'liq Maslahatlari", host: "Dr. Nodira Xo'jayeva", category: 'health',
    emoji: '🏥', episodes: 36, subscribers: 2500, rating: 4.8, isOriginal: true,
    desc: "Shifokor maslahatlari — sog'liqni saqlash, dori va davolash haqida.",
    frequency: 'Ikki haftalik', language: "O'zbekcha",
  },
  {
    id: 'sh4', title: "San'at Dunyosi", host: 'Bobur Raximov', category: 'art',
    emoji: '🎨', episodes: 18, subscribers: 1200, rating: 4.6, isOriginal: true,
    desc: "Nogiron sanʼatkorlar — ijodiy jarayon, ilhom va san'at orqali erkinlik.",
    frequency: 'Haftalik', language: "O'zbekcha",
  },
  {
    id: 'sh5', title: "Ota-Onalik So'ati", host: "Gulnora Tosheva", category: 'parenting',
    emoji: '👨‍👩‍👧', episodes: 20, subscribers: 2100, rating: 4.8, isOriginal: true,
    desc: "Maxsus ehtiyojli bolalar ota-onalari uchun amaliy maslahat va qo'llab-quvvatlash.",
    frequency: 'Haftalik', language: "O'zbekcha",
  },
  {
    id: 'sh6', title: "Texnologiya va Nogironlik", host: "To'lqin Abdurahimov", category: 'tech',
    emoji: '💻', episodes: 15, subscribers: 980, rating: 4.5, isOriginal: true,
    desc: "Qulay texnologiyalar, yangi ilovalar, gadjetlar va yordamchi vositalar.",
    frequency: 'Oylik', language: "O'zbekcha, Inglizcha",
  },
  {
    id: 'sh7', title: "Madaniyat Ildizlari", host: 'Xolida buvi', category: 'culture',
    emoji: '🏛️', episodes: 12, subscribers: 1600, rating: 4.9, isOriginal: true,
    desc: "O'zbek madaniy merosi — nogiron insonlar nuqtai nazaridan. An'anlar va hikoyalar.",
    frequency: 'Oylik', language: "O'zbekcha",
  },
  {
    id: 'sh8', title: "Erkin Suhbat", host: 'Turli mehmonlar', category: 'talk',
    emoji: '💬', episodes: 30, subscribers: 1450, rating: 4.4, isOriginal: true,
    desc: "Norasmiy suhbatlar — joriy voqealar, jamiyat mavzulari, do'stona muhit.",
    frequency: 'Haftalik', language: "O'zbekcha",
  },
];

/* ── Featured Episodes ── */
const FEATURED_EPISODES = [
  { id: 'ep1', showId: 'sh1', showTitle: 'IMKON Hikoyalari', number: 45, title: "Ko'r gilamchining hikoyasi — Usta Halima", duration: 2700, plays: 4500, publishedAt: '2026-04-20', emoji: '📖', desc: "Buxorolik ko'r gilamchi 40 yillik tajribasini so'zlaydi — barmoqlar ko'radi.", hasTranscript: true, hasSignLanguage: true },
  { id: 'ep2', showId: 'sh3', showTitle: "Sog'liq Maslahatlari", number: 36, title: "Surunkali og'riq bilan yashash — 5 usul", duration: 1800, plays: 3200, publishedAt: '2026-04-18', emoji: '🏥', desc: "Dr. Nodira og'riq boshqarish texnikalarini tushuntiradi.", hasTranscript: true, hasSignLanguage: false },
  { id: 'ep3', showId: 'sh2', showTitle: "Huquqlar So'ati", number: 24, title: "2026 yil yangi qonunlar — nima o'zgardi?", duration: 3600, plays: 2800, publishedAt: '2026-04-15', emoji: '⚖️', desc: "Nogironlar huquqlari bo'yicha yangi qonunchilik tahlili.", hasTranscript: true, hasSignLanguage: false },
  { id: 'ep4', showId: 'sh5', showTitle: "Ota-Onalik So'ati", number: 20, title: "Autizmli bola bilan aloqa — ota tajribasi", duration: 2400, plays: 3800, publishedAt: '2026-04-12', emoji: '👨‍👩‍👧', desc: "Bobur aka o'g'li bilan aloqa yo'lini topish tajribasini ulashadi.", hasTranscript: true, hasSignLanguage: true },
];

/* ── Player State ── */
function PodcastPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(42);
  const [speed, setSpeed] = useState(1);

  return (
    <div className="rounded-2xl p-4 border" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #eff6ff, #f5f3ff)' }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-2xl">📖</div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate" style={{ color: 'var(--theme-text)' }}>Ko'r gilamchining hikoyasi — Usta Halima</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>IMKON Hikoyalari • №45</div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button className="p-1.5 rounded-lg hover:bg-white/50"><Heart className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} /></button>
          <button className="p-1.5 rounded-lg hover:bg-white/50"><Download className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} /></button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-mono" style={{ color: 'var(--theme-text-muted)' }}>18:54</span>
        <div className="flex-1 h-1.5 bg-white/50 rounded-full overflow-hidden cursor-pointer">
          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-xs font-mono" style={{ color: 'var(--theme-text-muted)' }}>45:00</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button className="p-1.5 rounded-full hover:bg-white/50"><SkipForward className="h-4 w-4 rotate-180" style={{ color: 'var(--theme-text-secondary)' }} /></button>
        <button onClick={() => setIsPlaying(!isPlaying)} className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg hover:bg-blue-700">
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <button className="p-1.5 rounded-full hover:bg-white/50"><SkipForward className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} /></button>
        <button onClick={() => setSpeed(speed >= 2 ? 0.5 : speed + 0.5)} className="px-2 py-1 rounded-lg text-xs font-bold hover:bg-white/50" style={{ color: 'var(--theme-text-secondary)' }}>
          {speed}x
        </button>
      </div>

      {/* Transcript toggle */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <Button variant="outline" className="text-xs"><MessageSquare className="h-3.5 w-3.5" /> Transkript</Button>
        <Button variant="outline" className="text-xs"><Share2 className="h-3.5 w-3.5" /> Ulashish</Button>
      </div>
    </div>
  );
}

/* ── Show Card ── */
function ShowCard({ show }: { show: typeof SHOWS[0] }) {
  return (
    <div className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-lg" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="h-28 flex items-center justify-center text-4xl relative" style={{ background: show.category === 'stories' ? 'linear-gradient(135deg, #dbeafe, #bfdbfe)' : show.category === 'rights' ? 'linear-gradient(135deg, #fef3c7, #fde68a)' : show.category === 'health' ? 'linear-gradient(135deg, #dcfce7, #bbf7d0)' : show.category === 'art' ? 'linear-gradient(135deg, #f5f3ff, #ede9fe)' : show.category === 'parenting' ? 'linear-gradient(135deg, #fce7f3, #fbcfe8)' : show.category === 'tech' ? 'linear-gradient(135deg, #ecfeff, #cffafe)' : show.category === 'culture' ? 'linear-gradient(135deg, #fef2f2, #fecaca)' : 'linear-gradient(135deg, #f1f5f9, #e2e8f0)' }}>
        <span>{show.emoji}</span>
        {show.isOriginal && <span className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">IMKON</span>}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{show.title}</h3>
        <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{show.host}</p>
        <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--theme-text-secondary)' }}>{show.desc}</p>
        <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          <span><Headphones className="h-3 w-3 inline" /> {show.episodes}</span>
          <span><Users className="h-3 w-3 inline" /> {(show.subscribers / 1000).toFixed(1)}K</span>
          <span className="flex items-center"><Star className="h-3 w-3 text-amber-500 fill-amber-500" /> {show.rating}</span>
        </div>
        <div className="flex gap-2 mt-3">
          <Button className="flex-1 text-xs"><Play className="h-3.5 w-3.5" /> Tinglash</Button>
          <Button variant="outline" className="text-xs"><Rss className="h-3.5 w-3.5" /> Obuna</Button>
        </div>
      </div>
    </div>
  );
}

/* ── Episode Card ── */
function EpisodeCard({ episode }: { episode: typeof FEATURED_EPISODES[0] }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border transition-all hover:shadow-sm" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <button className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0 hover:bg-blue-200">
        <Play className="h-4 w-4 text-blue-600 ml-0.5" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{episode.title}</div>
        <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{episode.showTitle} • №{episode.number}</div>
        <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--theme-text-secondary)' }}>{episode.desc}</p>
        <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          <span><Clock className="h-3 w-3 inline" /> {Math.floor(episode.duration / 60)} daq</span>
          <span><Play className="h-3 w-3 inline" /> {(episode.plays / 1000).toFixed(1)}K</span>
          <span>{episode.publishedAt}</span>
          {episode.hasTranscript && <Badge variant="info" size="sm">📝</Badge>}
          {episode.hasSignLanguage && <Badge variant="success" size="sm">🤟</Badge>}
        </div>
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button className="p-1.5 rounded-lg hover:bg-gray-100"><Download className="h-3.5 w-3.5" style={{ color: 'var(--theme-text-muted)' }} /></button>
        <button className="p-1.5 rounded-lg hover:bg-gray-100"><Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--theme-text-muted)' }} /></button>
      </div>
    </div>
  );
}

/* ── Creator Dashboard ── */
function CreatorSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Mic className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Podcast yarating</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>O'z ovozingizni eshittiring — biz yordam beramiz</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: '🎙️', title: "Brauzerda yozish", desc: "Professional sifatda — to'g'ridan to'g'ri brauzerda" },
            { icon: '📤', title: "Audio yuklash", desc: "Tayyor yozuvni yuklang — AI qayta ishlaydi" },
            { icon: '📱', title: "Mobil yozish", desc: "Telefondan yozing — qulay va tez" },
          ].map((opt, i) => (
            <button key={i} className="p-4 rounded-xl border text-left hover:shadow-md transition-shadow" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{opt.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{opt.title}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{opt.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 p-4 rounded-xl" style={{ background: 'var(--theme-surface-2)' }}>
          <h3 className="font-medium text-sm mb-2" style={{ color: 'var(--theme-text)' }}>AI yordami</h3>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {[
              '🔇 Shovqinni avtomatik tozalash',
              '📝 4 tilda transkripsiya',
              '✂️ Jimjitlik va "eee"ni olib tashlash',
              '🎵 Intro/outro musiqa qo\'shish',
              '📋 Show notes avtomatik yaratish',
              '📊 Analitika va statistika',
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-1.5" style={{ color: 'var(--theme-text-secondary)' }}>
                <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" /> {f}
              </div>
            ))}
          </div>
        </div>

        <Button className="w-full mt-3"><Plus className="h-4 w-4" /> Yangi podcast yaratish</Button>
      </CardContent>
    </Card>
  );
}

/* ── Distribution ── */
function DistributionSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Globe className="h-5 w-5 text-blue-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Tarqatish kanallari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Avtomatik tarqatiladi — butun dunyoga</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { platform: 'Apple Podcasts', emoji: '🍎', status: 'active' },
            { platform: 'Spotify', emoji: '🟢', status: 'active' },
            { platform: 'YouTube', emoji: '▶️', status: 'active' },
            { platform: 'Google Podcasts', emoji: '🔍', status: 'active' },
          ].map((p, i) => (
            <div key={i} className="p-3 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{p.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{p.platform}</div>
              <Badge variant="success" size="sm" className="mt-1">Faol</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function PodcastsPage() {
  const { t } = useTranslation();
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredShows = categoryFilter === 'all' ? SHOWS : SHOWS.filter(s => s.category === categoryFilter);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #1e40af 40%, #3b82f6 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Headphones className="h-6 w-6 text-blue-300" />
          <Badge variant="info" size="sm" className="bg-blue-400/20 text-blue-200 border-blue-400/30">Podkastlar</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IMKON Podkastlari</h1>
        <p className="text-blue-200 max-w-2xl text-sm">
          Nogiron insonlarning ovozlari — hikoyalar, huquqlar, sog'liq, san'at va madaniyat.
          Tinglang, yarating, ulashing. Har bir ovoz muhim.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-blue-500 hover:bg-blue-600 text-white"><Headphones className="h-4 w-4" /> Tinglash</Button>
          <Button variant="outline" className="border-blue-400/50 text-blue-200 hover:bg-blue-400/10"><Mic className="h-4 w-4" /> Podcast yaratish</Button>
        </div>
      </div>

      {/* Player */}
      <PodcastPlayer />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { value: SHOWS.length.toString(), label: "Shоw'lar", icon: '🎙️', color: '#2563eb' },
          { value: '200+', label: 'Epizodlar', icon: '🎧', color: '#7c3aed' },
          { value: '14.8K', label: 'Obunchilar', icon: '👥', color: '#059669' },
          { value: '500K+', label: 'Tinglanganlar', icon: '▶️', color: '#d97706' },
        ].map((s, i) => (
          <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{s.icon}</span>
            <div className="font-bold text-xl mt-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Shows */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Radio className="h-5 w-5 text-blue-600" /> IMKON Showlari
          </h2>
          <div className="flex gap-1 overflow-x-auto">
            {[{ key: 'all', label: 'Barchasi' }, { key: 'stories', label: '📖 Hikoyalar' }, { key: 'health', label: '🏥 Sog\'liq' }, { key: 'rights', label: '⚖️ Huquq' }, { key: 'parenting', label: '👨‍👩‍👧 Oila' }].map(f => (
              <button key={f.key} onClick={() => setCategoryFilter(f.key)} className={cn('px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap', categoryFilter === f.key ? 'bg-blue-600 text-white' : '')} style={categoryFilter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>{f.label}</button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredShows.map(s => <ShowCard key={s.id} show={s} />)}
        </div>
      </div>

      {/* Featured Episodes */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50"><TrendingUp className="h-5 w-5 text-purple-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Trendga chiqqan epizodlar</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Eng ko'p tinglangan</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {FEATURED_EPISODES.map(ep => <EpisodeCard key={ep.id} episode={ep} />)}
          </div>
        </CardContent>
      </Card>

      {/* Creator */}
      <CreatorSection />

      {/* Distribution */}
      <DistributionSection />

      {/* Accessibility */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Accessibility className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Qulay podkasting</p>
              <p>Barcha epizodlarda transkript mavjud. Tanlangan epizodlarda ishora tili tarjimasi bor. O'zgaruvchan tezlik (0.5x — 3x), jimjitlikni o'tkazib yuborish, boblar(chapters) bo'yicha navigatsiya va oflayn tinglash imkoniyati. Ekran o'quvchi to'liq qo'llab-quvvatlanadi.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
