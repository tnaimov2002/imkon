import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Clock, HandHeart, Users, Star, ArrowRightLeft, Plus, Search,
  Heart, CheckCircle2, MapPin, Calendar, MessageSquare, Award,
  TrendingUp, ShieldCheck, Sparkles, Gift, Timer, ChevronRight,
  ArrowUp, ArrowDown, Handshake, BookOpen, RefreshCw, Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Time Bank Account ── */
const MY_ACCOUNT = {
  hoursGiven: 23.5, hoursReceived: 18.0, balance: 10.5,
  lifetimeHours: 41.5, rating: 4.9, reviewsCount: 14,
  startingBonus: 5, caregiverCredits: 3, streak: 8,
};

/* ── Service Categories ── */
const CATEGORIES = [
  { key: 'teaching', label: "O'qitish", emoji: '📚', count: 45, desc: "Til, musiqa, hunarmandchilik, texnologiya" },
  { key: 'companionship', label: 'Hamrohlik', emoji: '🤝', count: 38, desc: "Suhbat, sayr, ovqat, o'yin" },
  { key: 'expertise', label: 'Mutaxassislik', emoji: '💼', count: 22, desc: "Huquqiy, tibbiy, biznes maslahat" },
  { key: 'practical', label: 'Amaliy yordam', emoji: '🔧', count: 56, desc: "Xarid, texnologiya, hujjatlar" },
  { key: 'translation', label: 'Tarjima', emoji: '🌐', count: 18, desc: "Ishora tili, til tarjimasi, o'qish" },
  { key: 'creative', label: 'Ijodiy', emoji: '🎨', count: 31, desc: "San'at, fotosurat, yozuv, musiqa" },
];

/* ── Active Offers ── */
const OFFERS = [
  { id: 'o1', user: 'Malika U.', avatar: '👩‍🏫', title: "Ingliz tili darslari", category: 'teaching', mode: 'online', hours: 2, rating: 4.9, location: 'Toshkent', desc: "IELTS tayyorgarlik va suhbat mashqlari" },
  { id: 'o2', user: 'Nodir T.', avatar: '🧑‍🦽', title: "Kompyuter ta'mirlash", category: 'practical', mode: 'in_person', hours: 3, rating: 4.7, location: 'Rishton', desc: "Noutbuk va telefon sozlash, dastur o'rnatish" },
  { id: 'o3', user: 'Xolida buvi', avatar: '👵', title: "Hayot hikoyalari va maslahat", category: 'companionship', mode: 'both', hours: 5, rating: 5.0, location: 'Buxoro', desc: "70 yillik tajriba — tinglash va yo'l ko'rsatish" },
  { id: 'o4', user: 'Javlon Q.', avatar: '👨‍⚖️', title: "Huquqiy maslahat", category: 'expertise', mode: 'online', hours: 1, rating: 4.8, location: 'Toshkent', desc: "Nogironlar huquqlari va davlat imtiyozlari" },
  { id: 'o5', user: 'Dilnoza U.', avatar: '👩‍🔧', title: "Zargarlik san'ati o'rgatish", category: 'creative', mode: 'in_person', hours: 4, rating: 4.9, location: 'Samarqand', desc: "Kumush ishlash va dizayn asoslari" },
  { id: 'o6', user: 'Munavvar opa', avatar: '👩‍🦳', title: "Ishora tili tarjimasi", category: 'translation', mode: 'both', hours: 6, rating: 5.0, location: "Farg'ona", desc: "O'zbek ishora tili — rasmiy va norasmiy" },
];

/* ── Active Requests ── */
const REQUESTS = [
  { id: 'r1', user: 'Ahmad K.', avatar: '🧑‍🦯', title: "Matnlarni ovozli o'qib berish", category: 'practical', urgency: 'normal', hours: 2, location: 'Toshkent' },
  { id: 'r2', user: 'Bobur R.', avatar: '👨‍🎨', title: "Veb-sayt yaratishda yordam", category: 'expertise', urgency: 'normal', hours: 5, location: 'Toshkent' },
  { id: 'r3', user: 'Gulnora T.', avatar: '👩', title: "Davlat xizmatlariga hamrohlik", category: 'accompaniment', urgency: 'high', hours: 3, location: 'Samarqand' },
];

/* ── Recent Exchanges ── */
const EXCHANGES = [
  { id: 'e1', giver: 'Malika U.', receiver: 'Siz', service: "Ingliz tili darsi", hours: 1.5, date: '2026-04-21', status: 'completed' as const, rating: 5 },
  { id: 'e2', giver: 'Siz', receiver: 'Ahmad K.', service: "Kitob o'qib berish", hours: 2, date: '2026-04-19', status: 'completed' as const, rating: 5 },
  { id: 'e3', giver: 'Siz', receiver: 'Bobur R.', service: "Dizayn maslahati", hours: 1, date: '2026-04-17', status: 'completed' as const, rating: 4 },
  { id: 'e4', giver: 'Nodir T.', receiver: 'Siz', service: "Telefon sozlash", hours: 0.5, date: '2026-04-15', status: 'completed' as const, rating: 5 },
];

/* ── Time Circles ── */
const TIME_CIRCLES = [
  { id: 'tc1', name: "Toshkent yordamlashuv doirasi", members: 8, maxMembers: 10, focus: 'Aralash ko\'nikmalar', meetDay: 'Har shanba', emoji: '🤝' },
  { id: 'tc2', name: "Ijodkorlar almashinuvi", members: 6, maxMembers: 8, focus: "San'at va hunarmandchilik", meetDay: 'Har chorshanba', emoji: '🎨' },
  { id: 'tc3', name: "Texnologiya yordami", members: 5, maxMembers: 10, focus: 'Kompyuter va telefon', meetDay: 'Har juma', emoji: '💻' },
];

/* ── Balance Card ── */
function BalanceSection() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}>
        <ArrowUp className="h-5 w-5 text-emerald-600 mx-auto" />
        <div className="font-bold text-xl mt-1 text-emerald-700">{MY_ACCOUNT.hoursGiven}</div>
        <div className="text-xs text-emerald-600">Berilgan soatlar</div>
      </div>
      <div className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}>
        <ArrowDown className="h-5 w-5 text-blue-600 mx-auto" />
        <div className="font-bold text-xl mt-1 text-blue-700">{MY_ACCOUNT.hoursReceived}</div>
        <div className="text-xs text-blue-600">Olingan soatlar</div>
      </div>
      <div className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #fefce8, #fef9c3)' }}>
        <Clock className="h-5 w-5 text-amber-600 mx-auto" />
        <div className="font-bold text-xl mt-1 text-amber-700">{MY_ACCOUNT.balance}</div>
        <div className="text-xs text-amber-600">Joriy balans</div>
      </div>
      <div className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)' }}>
        <TrendingUp className="h-5 w-5 text-purple-600 mx-auto" />
        <div className="font-bold text-xl mt-1 text-purple-700">{MY_ACCOUNT.lifetimeHours}</div>
        <div className="text-xs text-purple-600">Jami soatlar</div>
      </div>
    </div>
  );
}

/* ── Offer Card ── */
function OfferCard({ offer }: { offer: typeof OFFERS[0] }) {
  return (
    <div className="p-4 rounded-xl border transition-all hover:shadow-md" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{offer.avatar}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{offer.title}</div>
          <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{offer.user} • {offer.location}</div>
          <p className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{offer.desc}</p>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant={offer.mode === 'online' ? 'info' : offer.mode === 'in_person' ? 'success' : 'warning'} size="sm">
              {offer.mode === 'online' ? '💻 Onlayn' : offer.mode === 'in_person' ? '🏠 Yuzma-yuz' : '🔄 Ikkalasi'}
            </Badge>
            <span className="flex items-center gap-0.5 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              <Star className="h-3 w-3 text-amber-500 fill-amber-500" /> {offer.rating}
            </span>
            <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>⏱ {offer.hours} soat/hafta</span>
          </div>
        </div>
        <Button variant="outline" className="shrink-0 text-xs"><Handshake className="h-3.5 w-3.5" /> So'rov</Button>
      </div>
    </div>
  );
}

/* ── Principles Section ── */
function PrinciplesSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50"><Heart className="h-5 w-5 text-emerald-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Asosiy tamoyillar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Vaqt banki falsafasi — tenglik va qadr-qimmat</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: '⚖️', title: "Vaqt = Vaqt", desc: "1 soat = 1 soat. Shifokorning soati = talabaning soati. Hamma teng." },
            { icon: '🤝', title: "O'zarolik", desc: "Xayriya emas — o'zaro yordam. Hamma beradi VA oladi." },
            { icon: '💎', title: "Har bir hissa qadrli", desc: "Tinglash, o'qitish, hamrohlik — barchasi bir xil muhim." },
          ].map((p, i) => (
            <div key={i} className="p-4 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
              <span className="text-2xl">{p.icon}</span>
              <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{p.title}</div>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function TimeBankPage() {
  const { t } = useTranslation();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const filteredOffers = categoryFilter === 'all' ? OFFERS : OFFERS.filter(o => o.category === categoryFilter);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 40%, #059669 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <HandHeart className="h-6 w-6 text-emerald-300" />
          <Badge variant="success" size="sm" className="bg-emerald-400/20 text-emerald-200 border-emerald-400/30">Vaqt Banki</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IMKON Vaqt Banki</h1>
        <p className="text-emerald-200 max-w-2xl text-sm">
          Muqobil iqtisodiyot — VAQT valyuta. 1 soat berilgan = 1 soat olingan. Har bir inson teng.
          Pul to'siq emas. Qo'shni qo'shniga yordam beradi.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white"><Plus className="h-4 w-4" /> Vaqt taklif qilish</Button>
          <Button variant="outline" className="border-emerald-400/50 text-emerald-200 hover:bg-emerald-400/10"><Search className="h-4 w-4" /> Yordam so'rash</Button>
        </div>
      </div>

      {/* Balance */}
      <BalanceSection />

      {/* Principles */}
      <PrinciplesSection />

      {/* Categories */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <Target className="h-5 w-5 text-emerald-600" /> Xizmat toifalari
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCategoryFilter(c.key === categoryFilter ? 'all' : c.key)} className={cn('p-3 rounded-xl border text-center transition-all', categoryFilter === c.key ? 'ring-2 ring-emerald-400 border-emerald-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl">{c.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{c.label}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{c.count} taklif</div>
            </button>
          ))}
        </div>
      </div>

      {/* Offers */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-blue-50"><Gift className="h-5 w-5 text-blue-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Faol takliflar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Jamiyat a'zolari taklif qilayotgan xizmatlar</p></div><Badge variant="info" size="sm" className="ml-auto">{filteredOffers.length}</Badge></div></CardHeader>
        <CardContent><div className="space-y-3">{filteredOffers.map(o => <OfferCard key={o.id} offer={o} />)}</div></CardContent>
      </Card>

      {/* Requests */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-amber-50"><HandHeart className="h-5 w-5 text-amber-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Yordam so'rovlari</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Jamiyat a'zolari izlayotgan xizmatlar</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {REQUESTS.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: r.urgency === 'high' ? '#f59e0b' : 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-xl">{r.avatar}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{r.title}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{r.user} • {r.location} • ~{r.hours} soat</div>
                </div>
                {r.urgency === 'high' && <Badge variant="warning" size="sm">Shoshilinch</Badge>}
                <Button className="text-xs bg-emerald-600 hover:bg-emerald-700"><Handshake className="h-3.5 w-3.5" /> Yordam berish</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Exchanges */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-purple-50"><ArrowRightLeft className="h-5 w-5 text-purple-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>So'nggi almashuvlar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sizning vaqt tranzaksiyalaringiz</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {EXCHANGES.map(e => (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold', e.giver === 'Siz' ? 'bg-emerald-500' : 'bg-blue-500')}>
                  {e.giver === 'Siz' ? '↑' : '↓'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm" style={{ color: 'var(--theme-text)' }}>
                    <span className="font-medium">{e.giver}</span> → <span className="font-medium">{e.receiver}</span>
                  </div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{e.service} • {e.date}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm" style={{ color: e.giver === 'Siz' ? '#059669' : '#2563eb' }}>{e.giver === 'Siz' ? '+' : '-'}{e.hours} soat</div>
                  <div className="flex items-center gap-0.5">{Array.from({length: e.rating}).map((_, i) => <Star key={i} className="h-2.5 w-2.5 text-amber-500 fill-amber-500" />)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Time Circles */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-rose-50"><Users className="h-5 w-5 text-rose-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Vaqt doiralari</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Muntazam almashinuv guruhlari — chuqur aloqalar</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            {TIME_CIRCLES.map(tc => (
              <div key={tc.id} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-2xl">{tc.emoji}</span>
                <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{tc.name}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{tc.focus} • {tc.meetDay}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>👥 {tc.members}/{tc.maxMembers}</div>
                <Button variant="outline" className="w-full mt-2 text-xs">Qo'shilish</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Safety Note */}
      <Card><CardContent className="py-4"><div className="flex items-start gap-3"><ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" /><div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}><p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Xavfsizlik va ishonch</p><p>Barcha a'zolar IMKON tasdiqlangan. Ikki tomonlama baho tizimi, xavfsiz uchrashish joylari tavsiyasi, favqulodda aloqa va nizoni hal qilish mexanizmlari mavjud. Yomon niyatli foydalanuvchilar tizimdan chiqariladi.</p></div></div></CardContent></Card>
    </div>
  );
}
