import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Gamepad2, Trophy, Users, Star, Play, Clock, Heart,
  Zap, Brain, Eye, Ear, Hand, Accessibility, Settings,
  ChevronRight, BarChart3, Crown, Medal, Swords, Shield,
  Timer, Target, Sparkles, Music, Puzzle, MessageSquare,
  Search, Filter, Plus, Download, TrendingUp, Award,
  Volume2, MonitorSmartphone, Keyboard, MousePointer,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Game Catalog ── */
const GAMES = [
  { id: 'g1', title: "So'z O'yini", genre: 'cognitive', emoji: '📝', players: '1-4', rating: 4.8, plays: 12500, difficulty: ['easy', 'medium'], inputs: ['keyboard', 'voice'], desc: "O'zbekcha so'z topish — lug'atni boyitish", a11y: ['screen_reader', 'voice_control', 'high_contrast'] },
  { id: 'g2', title: "Xotira Saroyri", genre: 'cognitive', emoji: '🧠', players: '1', rating: 4.6, plays: 8900, difficulty: ['easy', 'medium', 'hard'], inputs: ['keyboard', 'mouse', 'switch'], desc: "Juft topish — xotirani mustahkamlash", a11y: ['screen_reader', 'large_targets', 'slow_mode'] },
  { id: 'g3', title: "Shaxmat", genre: 'social', emoji: '♟️', players: '2', rating: 4.9, plays: 23400, difficulty: ['easy', 'medium', 'hard', 'expert'], inputs: ['keyboard', 'mouse', 'voice'], desc: "Klassik shaxmat — onlayn raqobat", a11y: ['screen_reader', 'voice_control', 'high_contrast', 'no_time_limit'] },
  { id: 'g4', title: "Nard", genre: 'social', emoji: '🎲', players: '2', rating: 4.7, plays: 15600, difficulty: ['easy', 'medium'], inputs: ['keyboard', 'mouse', 'touch'], desc: "An'anaviy nard — do'stlar bilan o'ynang", a11y: ['large_targets', 'high_contrast', 'audio_cues'] },
  { id: 'g5', title: "Musiqa Uyg'unligi", genre: 'creative', emoji: '🎵', players: '1', rating: 4.5, plays: 6700, difficulty: ['easy', 'medium'], inputs: ['keyboard', 'switch', 'voice'], desc: "Ritmik o'yin — moslashuvchan timing", a11y: ['visual_rhythm', 'haptic_feedback', 'flexible_timing'] },
  { id: 'g6', title: "Rasm Topishmoq", genre: 'creative', emoji: '🎨', players: '2-8', rating: 4.4, plays: 9800, difficulty: ['easy'], inputs: ['mouse', 'touch', 'switch'], desc: "Chizing va topishtirlaring — Pictionary uslubida", a11y: ['large_canvas', 'voice_describe', 'simplified_drawing'] },
  { id: 'g7', title: "Bilimdon", genre: 'cognitive', emoji: '❓', players: '1-10', rating: 4.7, plays: 18200, difficulty: ['easy', 'medium', 'hard'], inputs: ['keyboard', 'mouse', 'voice', 'switch'], desc: "O'zbekiston haqida viktorina — bilimingizni sinang", a11y: ['screen_reader', 'voice_control', 'no_time_limit', 'large_text'] },
  { id: 'g8', title: "Qal'a Quruvchi", genre: 'creative', emoji: '🏰', players: '1', rating: 4.3, plays: 4500, difficulty: ['easy', 'medium'], inputs: ['keyboard', 'mouse', 'touch'], desc: "3D qurilish — ijodiy makon yarating", a11y: ['large_targets', 'simplified_controls', 'auto_assist'] },
  { id: 'g9', title: "O'zbek Karrom", genre: 'social', emoji: '🎯', players: '2-4', rating: 4.6, plays: 7800, difficulty: ['easy', 'medium'], inputs: ['mouse', 'touch'], desc: "An'anaviy stol o'yini — raqamiy versiya", a11y: ['aim_assist', 'slow_motion', 'large_targets'] },
  { id: 'g10', title: "Mantiqiy Labirint", genre: 'cognitive', emoji: '🧩', players: '1', rating: 4.5, plays: 5600, difficulty: ['easy', 'medium', 'hard'], inputs: ['keyboard', 'mouse', 'voice'], desc: "Bosqichma-bosqich mantiqiy topishmoqlar", a11y: ['screen_reader', 'voice_control', 'no_time_limit', 'hint_system'] },
];

/* ── Tournaments ── */
const TOURNAMENTS = [
  { id: 't1', game: 'Shaxmat', gameEmoji: '♟️', name: "Bahor Kubogi 2026", participants: 64, prize: '5,000,000 so\'m', startsAt: '2026-05-01', status: 'registration' as const, category: 'open' },
  { id: 't2', game: 'Bilimdon', gameEmoji: '❓', name: "Bilim Bellashuvi", participants: 128, prize: '2,000,000 so\'m', startsAt: '2026-05-10', status: 'registration' as const, category: "ko'zi ojiz" },
  { id: 't3', game: "So'z O'yini", gameEmoji: '📝', name: "So'z Ustasi", participants: 32, prize: '1,000,000 so\'m', startsAt: '2026-04-28', status: 'active' as const, category: 'open' },
];

/* ── Gamer Profile Stats ── */
const GAMER_STATS = {
  gamerTag: 'OyinBoz_2026', gamesPlayed: 156, hoursPlayed: 89, achievements: 23,
  rank: 'Oltin', winRate: 67,
};

/* ── Accessibility Input Methods ── */
const INPUT_METHODS = [
  { key: 'keyboard', label: 'Klaviatura', emoji: '⌨️', desc: "Standart yoki maxsus klaviatura" },
  { key: 'mouse', label: 'Sichqoncha', emoji: '🖱️', desc: "Standart, trackball, bosh harakati" },
  { key: 'switch', label: 'Tugma (Switch)', emoji: '🔘', desc: "1-2 tugmali boshqaruv" },
  { key: 'voice', label: 'Ovoz', emoji: '🎤', desc: "Ovozli buyruqlar bilan o'ynash" },
  { key: 'eye', label: "Ko'z kuzatuv", emoji: '👁️', desc: "Tobii va boshqa eye-tracking" },
  { key: 'gamepad', label: "Geympad", emoji: '🎮', desc: "Xbox Adaptive Controller va boshqa" },
  { key: 'touch', label: "Sensorli ekran", emoji: '📱', desc: "Katta tugmalar va moslashtirilgan" },
];

/* ── Game Card ── */
function GameCard({ game }: { game: typeof GAMES[0] }) {
  return (
    <div className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-lg group" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="h-32 flex items-center justify-center text-5xl relative" style={{ background: game.genre === 'cognitive' ? 'linear-gradient(135deg, #eff6ff, #dbeafe)' : game.genre === 'social' ? 'linear-gradient(135deg, #fef3c7, #fde68a)' : 'linear-gradient(135deg, #f5f3ff, #ede9fe)' }}>
        <span className="group-hover:scale-110 transition-transform">{game.emoji}</span>
        <div className="absolute top-2 right-2 flex gap-1">
          {game.a11y.includes('voice_control') && <span className="bg-white/80 rounded-full p-1" title="Ovozli boshqaruv">🎤</span>}
          {game.a11y.includes('screen_reader') && <span className="bg-white/80 rounded-full p-1" title="Ekran o'quvchi">👁️</span>}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{game.title}</h3>
          <div className="flex items-center gap-0.5">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            <span className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>{game.rating}</span>
          </div>
        </div>
        <p className="text-xs mb-2" style={{ color: 'var(--theme-text-muted)' }}>{game.desc}</p>
        <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
          <span><Users className="h-3 w-3 inline" /> {game.players}</span>
          <span><Play className="h-3 w-3 inline" /> {(game.plays / 1000).toFixed(1)}K</span>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {game.difficulty.map(d => (
            <Badge key={d} variant={d === 'easy' ? 'success' : d === 'medium' ? 'warning' : 'error'} size="sm">
              {d === 'easy' ? 'Oson' : d === 'medium' ? "O'rta" : d === 'hard' ? 'Qiyin' : 'Ekspert'}
            </Badge>
          ))}
        </div>
        <Button className="w-full"><Play className="h-4 w-4" /> O'ynash</Button>
      </div>
    </div>
  );
}

/* ── Tournament Card ── */
function TournamentCard({ tournament }: { tournament: typeof TOURNAMENTS[0] }) {
  return (
    <div className="p-4 rounded-xl border" style={{ borderColor: tournament.status === 'active' ? '#f59e0b' : 'var(--theme-border)', background: tournament.status === 'active' ? 'linear-gradient(135deg, #fffbeb, #fef3c7)' : 'var(--theme-surface)' }}>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{tournament.gameEmoji}</span>
        <div className="flex-1">
          <div className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{tournament.name}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{tournament.game} • {tournament.category}</div>
        </div>
        <Badge variant={tournament.status === 'registration' ? 'info' : 'warning'} size="sm">
          {tournament.status === 'registration' ? "Ro'yxat ochiq" : 'Faol'}
        </Badge>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs mt-2">
        <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
          <div style={{ color: 'var(--theme-text-muted)' }}>Ishtirokchilar</div>
          <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{tournament.participants}</div>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
          <div style={{ color: 'var(--theme-text-muted)' }}>Mukofot</div>
          <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{tournament.prize}</div>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
          <div style={{ color: 'var(--theme-text-muted)' }}>Boshlanadi</div>
          <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{tournament.startsAt}</div>
        </div>
      </div>
      <Button variant="outline" className="w-full mt-3 text-xs"><Trophy className="h-3.5 w-3.5" /> Qatnashish</Button>
    </div>
  );
}

/* ── Therapeutic Gaming ── */
function TherapeuticSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-50"><Heart className="h-5 w-5 text-rose-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Terapevtik o'yinlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Shifokor tomonidan tavsiya etiladigan o'yinlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { icon: '🧠', title: "Kognitiv reabilitatsiya", desc: "Insult yoki bosh jarohati — xotira va diqqat", games: ['Xotira Saroyi', 'Mantiqiy Labirint'] },
            { icon: '✋', title: "Jismoniy terapiya", desc: "Qo'l koordinatsiyasi va aniqlik mashqlari", games: ["O'zbek Karrom", 'Rasm Topishmoq'] },
            { icon: '🗣️', title: "Nutq terapiyasi", desc: "Talaffuz va ovoz faollashtirish o'yinlari", games: ["So'z O'yini", 'Bilimdon'] },
            { icon: '🫂', title: "Ruhiy salomatlik", desc: "Kayfiyatni ko'tarish, xavotirni kamaytirish", games: ['Musiqa Uyg\'unligi', "Qal'a Quruvchi"] },
          ].map((t, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{t.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{t.title}</div>
              <p className="text-xs mt-1 mb-2" style={{ color: 'var(--theme-text-muted)' }}>{t.desc}</p>
              <div className="flex flex-wrap gap-1">
                {t.games.map(g => <Badge key={g} variant="info" size="sm">{g}</Badge>)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Gamer Profile ── */
function GamerProfile() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50"><Award className="h-5 w-5 text-indigo-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>O'yinchi profili</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{GAMER_STATS.gamerTag}</p>
          </div>
          <Badge variant="warning" size="sm" className="ml-auto">🏅 {GAMER_STATS.rank}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { value: GAMER_STATS.gamesPlayed, label: "O'yinlar", icon: '🎮' },
            { value: `${GAMER_STATS.hoursPlayed} soat`, label: 'Vaqt', icon: '⏱️' },
            { value: GAMER_STATS.achievements, label: 'Yutuqlar', icon: '🏆' },
            { value: `${GAMER_STATS.winRate}%`, label: "G'alaba", icon: '📈' },
          ].map((s, i) => (
            <div key={i} className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
              <span className="text-lg">{s.icon}</span>
              <div className="font-bold text-sm" style={{ color: 'var(--theme-text)' }}>{s.value}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function GamingPage() {
  const { t } = useTranslation();
  const [genreFilter, setGenreFilter] = useState('all');

  const filteredGames = genreFilter === 'all' ? GAMES : GAMES.filter(g => g.genre === genreFilter);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 40%, #7c3aed 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Gamepad2 className="h-6 w-6 text-purple-300" />
          <Badge variant="info" size="sm" className="bg-purple-400/20 text-purple-200 border-purple-400/30">O'yinlar</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Moslashuvchan O'yin Platformasi</h1>
        <p className="text-purple-200 max-w-2xl text-sm">
          Hamma uchun qulay o'yinlar — quvonch, aloqa, intellektual rivojlanish.
          Ovoz, tugma, ko'z yoki klaviatura bilan — siz ham o'ynaysiz!
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-purple-500 hover:bg-purple-600 text-white"><Play className="h-4 w-4" /> O'ynash</Button>
          <Button variant="outline" className="border-purple-400/50 text-purple-200 hover:bg-purple-400/10"><Trophy className="h-4 w-4" /> Turnirlar</Button>
        </div>
      </div>

      {/* Gamer Profile */}
      <GamerProfile />

      {/* Input Methods */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Settings className="h-5 w-5 text-purple-600" /> Boshqaruv usullari
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {INPUT_METHODS.map(m => (
            <div key={m.key} className="p-3 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl">{m.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Game Catalog */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Sparkles className="h-5 w-5 text-amber-500" /> O'yinlar katalogi
          </h2>
          <div className="flex gap-1">
            {[{ key: 'all', label: 'Barchasi' }, { key: 'cognitive', label: '🧠 Intellekt' }, { key: 'social', label: '👥 Ijtimoiy' }, { key: 'creative', label: '🎨 Ijodiy' }].map(f => (
              <button key={f.key} onClick={() => setGenreFilter(f.key)} className={cn('px-3 py-1 rounded-full text-xs font-medium', genreFilter === f.key ? 'bg-purple-600 text-white' : '')} style={genreFilter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>{f.label}</button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGames.map(g => <GameCard key={g.id} game={g} />)}
        </div>
      </div>

      {/* Tournaments */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50"><Trophy className="h-5 w-5 text-amber-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Turnirlar</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Raqobatbardosh o'yinlar — mukofotlar bilan</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {TOURNAMENTS.map(t => <TournamentCard key={t.id} tournament={t} />)}
          </div>
        </CardContent>
      </Card>

      {/* Therapeutic */}
      <TherapeuticSection />

      {/* Accessibility Notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Accessibility className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Hamma uchun o'yin</p>
              <p>Har bir o'yin kamida 3 xil boshqaruv usulini qo'llab-quvvatlaydi. Vaqt cheklovlari o'chirilishi mumkin, qiyinlik darajasi moslashtiriladi, va yordamchi rejimlar mavjud. Xbox Adaptive Controller, Tobii eye-tracking va oddiy tugmalar (switch) to'liq qo'llab-quvvatlanadi.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
