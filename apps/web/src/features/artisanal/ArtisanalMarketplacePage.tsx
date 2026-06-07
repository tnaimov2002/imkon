import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Palette, Star, Heart, ShoppingCart, MapPin, Award, Eye,
  ChevronRight, Filter, Search, Clock, Crown, Scissors, Brush,
  Gem, Frame, Package, Truck, Globe, Users, Shield, BookOpen,
  Camera, Video, MessageSquare, Plus, ArrowRight, CheckCircle2,
  Sparkles, TrendingUp, DollarSign, History, Handshake,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Craft Categories ── */
const CRAFT_CATEGORIES = [
  { key: 'textiles', label: "To'qimachilik", emoji: '🧶', count: 45, desc: 'Gilam, suzani, atlas, zardozi' },
  { key: 'ceramics', label: 'Kulolchilik', emoji: '🏺', count: 32, desc: "Rishton, G'ijduvon, Xorazm" },
  { key: 'metalwork', label: 'Metallsozlik', emoji: '⚒️', count: 18, desc: "Mis, kumush, zargarlik" },
  { key: 'woodwork', label: "Yog'ochsozlik", emoji: '🪵', count: 14, desc: "O'ymakorlik, mebel, cholg'u" },
  { key: 'paintings', label: 'Rassomchilik', emoji: '🎨', count: 56, desc: "Miniatyura, xattotlik, zamonaviy" },
  { key: 'fusion', label: 'Zamonaviy san\'at', emoji: '✨', count: 28, desc: "Fusion, mixed media, digital" },
];

/* ── Featured Artisans ── */
const FEATURED_ARTISANS = [
  {
    id: 'a1', name: 'Usta Halima Nazarova', specialty: "Ko'r gilamchi — 40 yillik tajriba", region: 'Buxoro',
    avatar: '👩‍🦯', level: 'grand_master' as const, rating: 4.9, sales: 234, bio: "Ko'rlik mening qo'llarimga ko'z berdi. Men gilamni barmoqlarim bilan ko'raman.",
    tradition: "Buxoro gilamboflik an'anasi", yearsActive: 40, accepts: true,
  },
  {
    id: 'a2', name: 'Usta Bobur Raximov', specialty: "Serebral falaj rassomi", region: 'Toshkent',
    avatar: '👨‍🎨', level: 'master' as const, rating: 4.8, sales: 156, bio: "Tananing cheklanishi — ruhning erkinligi. Har bir chiziq — g'alaba.",
    tradition: 'Zamonaviy Oʻzbek miniatyurasi', yearsActive: 15, accepts: true,
  },
  {
    id: 'a3', name: 'Usta Dilnoza Usmonova', specialty: "Kar zargar — zargarlik san'ati", region: 'Samarqand',
    avatar: '👩‍🔧', level: 'master' as const, rating: 5.0, sales: 89, bio: "Ovoz yo'q joyda go'zallik gapiradi. Kumush — mening tilim.",
    tradition: "Samarqand zargarlik an'anasi", yearsActive: 22, accepts: false,
  },
  {
    id: 'a4', name: 'Usta Nodir Toshmatov', specialty: 'Nogironlar aravachasida — kulolchilik', region: "Rishton",
    avatar: '🧑‍🦽', level: 'journeyman' as const, rating: 4.7, sales: 67, bio: "Loy meni erkin qiladi. Charxda o'tirganim — ikkinchi aravacham.",
    tradition: "Rishton kulolchilik an'anasi", yearsActive: 8, accepts: true,
  },
];

/* ── Featured Items ── */
const FEATURED_ITEMS = [
  {
    id: 'i1', title: "Buxoro ipak gilami — 200x300 sm", artisan: 'Usta Halima Nazarova', price: 12500000,
    priceUsd: 980, category: 'textiles', image: '🧶', isOneOfAKind: true, hours: 2400,
    story: "Bu gilam 3 oy davomida to'qilgan. Naqshlari Buxoro madaniyatining 500 yillik tarixi.",
  },
  {
    id: 'i2', title: 'Zamonaviy "Erkinlik" surati — akrilik', artisan: 'Usta Bobur Raximov', price: 3200000,
    priceUsd: 250, category: 'paintings', image: '🖼️', isOneOfAKind: true, hours: 120,
    story: "Serebral falajga qaramay, har bir bo'yoq — erkinlik qadami. Rang — mening gapim.",
  },
  {
    id: 'i3', title: "Kumush guldor ismo — qo'l ishlangan", artisan: 'Usta Dilnoza Usmonova', price: 1800000,
    priceUsd: 140, category: 'metalwork', image: '💍', isOneOfAKind: false, hours: 48,
    story: "Har bir ismo — so'zsiz sevgi bayoni. Samarqand uslubida, zamonaviy ko'rinishda.",
  },
  {
    id: 'i4', title: "Rishton ko'k lagʼan — klassik naqsh", artisan: 'Usta Nodir Toshmatov', price: 450000,
    priceUsd: 35, category: 'ceramics', image: '🍽️', isOneOfAKind: false, hours: 16,
    story: "Charx aylanadi — men ham. Har bir lagan ichida osmon rangli Rishton yashaydi.",
  },
  {
    id: 'i5', title: "Atlas chopon — an'anaviy tikuv", artisan: 'Usta Halima Nazarova', price: 2800000,
    priceUsd: 220, category: 'textiles', image: '👘', isOneOfAKind: false, hours: 180,
    story: "Atlasning har bir ipi — bir hikoya. Ko'rmayman, lekin ranglarni his qilaman.",
  },
  {
    id: 'i6', title: '"Jimjitlik simfoniyasi" — grafika', artisan: 'Usta Dilnoza Usmonova', price: 1500000,
    priceUsd: 117, category: 'paintings', image: '🎨', isOneOfAKind: true, hours: 60,
    story: "Kar sanʼatkor sifatida — ovozni rangda ifodalash mening vazifam.",
  },
];

/* ── Traditions ── */
const TRADITIONS = [
  { id: 't1', name: "Buxoro gilamboflik", region: 'Buxoro', status: 'endangered' as const, masters: 12, age: '2000+ yil', emoji: '🧶', desc: "Ko'r ustalar asrlar davomida saqlab kelgan gilam to'qish san'ati" },
  { id: 't2', name: "Rishton kulolchiligi", region: "Farg'ona vodiysi", status: 'thriving' as const, masters: 45, age: '800+ yil', emoji: '🏺', desc: "Ko'k glazurli keramika — Markaziy Osiyoning eng mashhur hunari" },
  { id: 't3', name: "Samarqand zargarchilik", region: 'Samarqand', status: 'vulnerable' as const, masters: 8, age: '1500+ yil', emoji: '💎', desc: "Kumush va oltin ishlash — Temuriylar davri merosiy" },
  { id: 't4', name: "Marg'ilon atlas to'qish", region: "Marg'ilon", status: 'thriving' as const, masters: 60, age: '1200+ yil', emoji: '🌈', desc: "Shoyi ip bilan qo'lda to'qilgan ikat — UNESCO merosi" },
  { id: 't5', name: "Xorazm o'ymakorligi", region: 'Xiva', status: 'vulnerable' as const, masters: 15, age: '1000+ yil', emoji: '🪵', desc: "Yog'och o'ymakorlik — Itchan-Qal'a an'analari" },
];

/* ── Artisan Level Badges ── */
const LEVEL_CONFIG: Record<string, { label: string; color: string; emoji: string }> = {
  apprentice: { label: 'Shogird', color: 'bg-gray-100 text-gray-700', emoji: '🌱' },
  journeyman: { label: "O'rta usta", color: 'bg-blue-100 text-blue-700', emoji: '⭐' },
  master: { label: 'Usta', color: 'bg-purple-100 text-purple-700', emoji: '🏆' },
  grand_master: { label: 'Katta Usta', color: 'bg-amber-100 text-amber-700', emoji: '👑' },
};

/* ── Category Filter ── */
function CategoryFilter({ selected, onSelect }: { selected: string; onSelect: (k: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      <button onClick={() => onSelect('all')} className={cn('px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all', selected === 'all' ? 'bg-amber-600 text-white shadow-md' : '')} style={selected !== 'all' ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>
        Barchasi
      </button>
      {CRAFT_CATEGORIES.map(c => (
        <button key={c.key} onClick={() => onSelect(c.key)} className={cn('px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5', selected === c.key ? 'bg-amber-600 text-white shadow-md' : '')} style={selected !== c.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>
          <span>{c.emoji}</span> {c.label}
        </button>
      ))}
    </div>
  );
}

/* ── Artisan Card ── */
function ArtisanCard({ artisan }: { artisan: typeof FEATURED_ARTISANS[0] }) {
  const lvl = LEVEL_CONFIG[artisan.level] ?? { label: artisan.level, color: 'bg-gray-100 text-gray-700', emoji: '🎨' };
  return (
    <div className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-lg" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="h-24 relative" style={{ background: 'linear-gradient(135deg, #92400e 0%, #b45309 50%, #d97706 100%)' }}>
        <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-xl border-3 border-white shadow-lg flex items-center justify-center text-2xl" style={{ background: 'var(--theme-surface)' }}>{artisan.avatar}</div>
      </div>
      <div className="pt-8 p-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{artisan.name}</h3>
          <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', lvl.color)}>{lvl.emoji} {lvl.label}</span>
        </div>
        <p className="text-xs mb-2" style={{ color: 'var(--theme-text-muted)' }}>{artisan.specialty}</p>
        <p className="text-xs italic mb-3" style={{ color: 'var(--theme-text-secondary)' }}>"{artisan.bio}"</p>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {artisan.region}</span>
          <span className="flex items-center gap-1"><Star className="h-3 w-3 text-amber-500" /> {artisan.rating}</span>
          <span className="flex items-center gap-1"><Package className="h-3 w-3" /> {artisan.sales} ta</span>
        </div>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="flex-1 text-xs"><Eye className="h-3.5 w-3.5" /> Profil</Button>
          {artisan.accepts && <Button className="flex-1 text-xs bg-amber-600 hover:bg-amber-700"><Handshake className="h-3.5 w-3.5" /> Buyurtma</Button>}
        </div>
      </div>
    </div>
  );
}

/* ── Item Card ── */
function ItemCard({ item }: { item: typeof FEATURED_ITEMS[0] }) {
  const [liked, setLiked] = useState(false);
  return (
    <div className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-lg group" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="h-48 flex items-center justify-center text-6xl relative" style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}>
        <span className="group-hover:scale-110 transition-transform">{item.image}</span>
        <button onClick={() => setLiked(!liked)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center">
          <Heart className={cn('h-4 w-4', liked ? 'fill-red-500 text-red-500' : 'text-gray-400')} />
        </button>
        {item.isOneOfAKind && (
          <span className="absolute top-3 left-3 bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">Yagona</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: 'var(--theme-text)' }}>{item.title}</h3>
        <p className="text-xs mb-2" style={{ color: 'var(--theme-text-muted)' }}>{item.artisan}</p>
        <p className="text-xs italic mb-3 line-clamp-2" style={{ color: 'var(--theme-text-secondary)' }}>"{item.story}"</p>
        <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>
          <Clock className="h-3 w-3" /> {item.hours} soat mehnat
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold" style={{ color: 'var(--theme-text)' }}>{(item.price / 1000).toLocaleString()}K so'm</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>~${item.priceUsd}</div>
          </div>
          <Button className="bg-amber-600 hover:bg-amber-700 text-xs"><ShoppingCart className="h-3.5 w-3.5" /> Sotib olish</Button>
        </div>
      </div>
    </div>
  );
}

/* ── Tradition Card ── */
function TraditionCard({ tradition }: { tradition: typeof TRADITIONS[0] }) {
  const statusColors = { thriving: 'bg-green-100 text-green-700', vulnerable: 'bg-amber-100 text-amber-700', endangered: 'bg-red-100 text-red-700' };
  const statusLabels = { thriving: 'Rivojlanmoqda', vulnerable: "Xavf ostida", endangered: "Yo'qolish xavfi" };
  return (
    <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="flex items-start gap-3">
        <span className="text-3xl">{tradition.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{tradition.name}</h3>
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusColors[tradition.status])}>{statusLabels[tradition.status]}</span>
          </div>
          <p className="text-xs mb-2" style={{ color: 'var(--theme-text-muted)' }}>{tradition.desc}</p>
          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
            <span><MapPin className="h-3 w-3 inline" /> {tradition.region}</span>
            <span><History className="h-3 w-3 inline" /> {tradition.age}</span>
            <span><Users className="h-3 w-3 inline" /> {tradition.masters} usta</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Commission Flow ── */
function CommissionSection() {
  const [step, setStep] = useState(0);
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'linear-gradient(135deg, #92400e, #d97706)' }}>
            <Handshake className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Maxsus buyurtma</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ustalarga shaxsiy buyurtma bering</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1 mb-6">
          {['So\'rov', 'Ko\'rib chiqish', 'Kelishuv', 'Ishlash', 'Topshirish'].map((lbl, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', i <= step ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-400')}>{i < step ? '✓' : i + 1}</div>
              <span className="text-xs hidden lg:block" style={{ color: i <= step ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}>{lbl}</span>
              {i < 4 && <div className={cn('flex-1 h-0.5 mx-0.5', i < step ? 'bg-amber-600' : 'bg-gray-200')} />}
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { icon: '🧶', type: "To'qimachilik buyurtmasi", desc: "Gilam, suzani, atlas — o'lcham va ranglarga qarab" },
            { icon: '🏺', type: 'Kulolchilik buyurtmasi', desc: "Maxsus naqsh va o'lchamdagi sopol buyumlar" },
            { icon: '💍', type: 'Zargarlik buyurtmasi', desc: "Shaxsiy dizayndagi kumush va oltin buyumlar" },
            { icon: '🎨', type: 'San\'at buyurtmasi', desc: "Portret, manzara, mavzuli rasm buyurtmasi" },
          ].map((c, i) => (
            <button key={i} className="p-4 rounded-xl border text-left hover:shadow-md transition-shadow" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{c.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{c.type}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{c.desc}</p>
              <div className="mt-2 text-xs font-medium" style={{ color: '#b45309' }}>Boshlash →</div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Patronship Section ── */
function PatronshipSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><Crown className="h-5 w-5 text-purple-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Homiylik dasturi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ustani qo'llab-quvvatlang — har oy</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { tier: '🌱 Qo\'llab-quvvatlovchi', price: '50,000 so\'m/oy', benefits: ["Yangiliklar", "Minnatdorchilik xati", "Profilda nishon"] },
            { tier: '⭐ Homiy', price: '200,000 so\'m/oy', benefits: ["Barcha + Yangi asarlar birinchi", "Virtual ustaxona tashrifi", "Ekskluziv yangiliklar"] },
            { tier: '👑 Katta Homiy', price: '500,000 so\'m/oy', benefits: ["Barcha + Yillik sifatida sovg'a", "Usta bilan suhbat", "Nomlangan asar olish"] },
          ].map((t, i) => (
            <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: i === 2 ? '#d97706' : 'var(--theme-border)', background: i === 2 ? 'linear-gradient(135deg, #fffbeb, #fef3c7)' : 'var(--theme-surface)' }}>
              <div className="text-lg font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>{t.tier}</div>
              <div className="text-sm font-bold mb-3" style={{ color: '#b45309' }}>{t.price}</div>
              <ul className="text-xs space-y-1.5 text-left">
                {t.benefits.map((b, j) => (
                  <li key={j} className="flex items-start gap-1.5" style={{ color: 'var(--theme-text-secondary)' }}>
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 shrink-0" /> {b}
                  </li>
                ))}
              </ul>
              <Button variant={i === 2 ? 'default' : 'outline'} className={cn('w-full mt-3 text-xs', i === 2 ? 'bg-amber-600 hover:bg-amber-700' : '')}>Homiy bo'lish</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Apprenticeship Section ── */
function ApprenticeshipSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><BookOpen className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Shogirdlik dasturi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ustadan o'rganing — an'anani davom ettiring</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { master: 'Usta Halima Nazarova', craft: "Buxoro gilamboflik", spots: 2, duration: '12 oy', stipend: "Bor", region: 'Buxoro' },
            { master: 'Usta Nodir Toshmatov', craft: "Rishton kulolchilik", spots: 3, duration: '6 oy', stipend: "Bor", region: 'Rishton' },
          ].map((a, i) => (
            <div key={i} className="p-4 rounded-xl border flex items-center gap-4" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-2xl">📚</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{a.craft}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{a.master} • {a.region}</div>
                <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                  <span>⏱ {a.duration}</span>
                  <span>💰 Stipendiya: {a.stipend}</span>
                  <span>👥 {a.spots} o'rin</span>
                </div>
              </div>
              <Button variant="outline" className="shrink-0 text-xs">Ariza berish</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Impact Stats ── */
function ImpactStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[
        { value: '127', label: 'Tasdiqlangan Ustalar', icon: '👨‍🎨', color: '#b45309' },
        { value: '1,247', label: 'Sotilgan asarlar', icon: '🎁', color: '#059669' },
        { value: '₿850M', label: "Ustalar daromadi", icon: '💰', color: '#7c3aed' },
        { value: '23', label: "Saqlab qolingan an'analar", icon: '🏛️', color: '#0891b2' },
      ].map((s, i) => (
        <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
          <span className="text-2xl">{s.icon}</span>
          <div className="font-bold text-xl mt-1" style={{ color: s.color }}>{s.value}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Main Page ── */
export function ArtisanalMarketplacePage() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredItems = selectedCategory === 'all' ? FEATURED_ITEMS : FEATURED_ITEMS.filter(i => i.category === selectedCategory);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #451a03 0%, #78350f 40%, #92400e 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Palette className="h-6 w-6 text-amber-300" />
          <Badge variant="warning" size="sm" className="bg-amber-400/20 text-amber-200 border-amber-400/30">Hunarmandchilik</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IMKON Hunarmandchilik Bozori</h1>
        <p className="text-amber-200 max-w-2xl text-sm">
          Nogiron ustalari tomonidan yaratilgan an'anaviy O'zbek hunarmandchiligi va zamonaviy san'at asarlari.
          Har bir xarid — bir hayotni o'zgartiradi, bir an'anani saqlab qoladi.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-amber-500 hover:bg-amber-600 text-black font-medium"><ShoppingCart className="h-4 w-4" /> Xarid qilish</Button>
          <Button variant="outline" className="border-amber-400/50 text-amber-200 hover:bg-amber-400/10"><Users className="h-4 w-4" /> Usta bo'lish</Button>
        </div>
      </div>

      {/* Impact */}
      <ImpactStats />

      {/* Categories */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Scissors className="h-5 w-5 text-amber-600" /> Toifalar
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {CRAFT_CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setSelectedCategory(c.key)} className={cn('p-3 rounded-xl border text-center transition-all hover:shadow-md', selectedCategory === c.key ? 'ring-2 ring-amber-400 border-amber-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-2xl">{c.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{c.label}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{c.count} asar</div>
            </button>
          ))}
        </div>
      </div>

      {/* Featured Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Sparkles className="h-5 w-5 text-amber-500" /> Tanlangan asarlar
          </h2>
          <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(item => <ItemCard key={item.id} item={item} />)}
        </div>
      </div>

      {/* Featured Artisans */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Award className="h-5 w-5 text-purple-500" /> Tanlangan Ustalar
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_ARTISANS.map(a => <ArtisanCard key={a.id} artisan={a} />)}
        </div>
      </div>

      {/* Heritage Traditions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50"><History className="h-5 w-5 text-amber-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Madaniy meros</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>An'anaviy hunarmandchilik an'analari — hududlar bo'yicha</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {TRADITIONS.map(t => <TraditionCard key={t.id} tradition={t} />)}
          </div>
        </CardContent>
      </Card>

      {/* Commission */}
      <CommissionSection />

      {/* Patronship */}
      <PatronshipSection />

      {/* Apprenticeship */}
      <ApprenticeshipSection />

      {/* Shipping */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50"><Globe className="h-5 w-5 text-blue-600" /></div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Xalqaro yetkazib berish</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>O'zbek san'atini butun dunyoga</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { icon: '📦', title: "Xavfsiz qadoqlash", desc: "Har bir asar alohida professional qadoqlanadi" },
              { icon: '✈️', title: "DHL/FedEx yetkazish", desc: "5-15 kun ichida butun dunyoga" },
              { icon: '📜', title: "Haqiqiylik sertifikati", desc: "Har bir asar bilan usta imzoli sertifikat" },
            ].map((f, i) => (
              <div key={i} className="p-4 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
                <span className="text-2xl">{f.icon}</span>
                <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{f.title}</div>
                <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="rounded-2xl p-6 text-center" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
        <h2 className="text-xl font-bold mb-2" style={{ color: '#451a03' }}>Siz ham usta bo'lishingiz mumkin!</h2>
        <p className="text-sm mb-4" style={{ color: '#78350f' }}>Nogiron hunarmand bo'lsangiz — IMKON platformasida mahsulotlaringizni soting</p>
        <Button className="bg-amber-600 hover:bg-amber-700 px-8"><Plus className="h-4 w-4" /> Usta sifatida ro'yxatdan o'tish</Button>
      </div>
    </div>
  );
}
