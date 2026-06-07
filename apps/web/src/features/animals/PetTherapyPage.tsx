import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Heart, Star, Users, Search, MapPin, Calendar, Phone,
  CheckCircle2, ChevronRight, Shield, Plus, Award, Eye,
  FileText, Clock, Sparkles, Home, Activity, Settings,
  GraduationCap, Globe, Bookmark, Share2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Service Animal Types ── */
const SERVICE_TYPES = [
  { key: 'guide', label: "Ko'rsatuvchi it", emoji: '🦮', desc: "Ko'zi ojiz foydalanuvchilar uchun", count: 12 },
  { key: 'hearing', label: 'Eshitish iti', emoji: '🐕', desc: "Ovozlarga ogohlantirish", count: 5 },
  { key: 'mobility', label: "Harakatlanish yordami", emoji: '🐕‍🦺', desc: "Aravachada yordamlashish", count: 8 },
  { key: 'seizure', label: 'Tutqanoq iti', emoji: '🐩', desc: "Tutqanoqni oldindan sezish", count: 3 },
  { key: 'psychiatric', label: "Ruhiy xizmat", emoji: '🐾', desc: "Xavotir va stress kamaylash", count: 7 },
  { key: 'therapy', label: 'Terapiya hayvoni', emoji: '🐈', desc: "Ruhiy salomatlik uchun", count: 15 },
];

/* ── Available Animals ── */
const ANIMALS = [
  { id: 'an1', name: 'Rex', species: 'It', breed: 'Labrador', age: '3 yosh', role: 'guide' as const, training: "Ko'rsatuvchi it maktabi (Turkiya)", status: 'available' as const, emoji: '🦮', desc: "Tajribali ko'rsatuvchi it — 2 yil xizmat tajribasi", compatibility: ["Ko'zi ojiz"] },
  { id: 'an2', name: 'Luna', species: 'It', breed: 'Golden Retriever', age: '2 yosh', role: 'therapy' as const, training: 'IMKON Terapiya dasturi', status: 'available' as const, emoji: '🐕', desc: 'Yumshoq va sabr-toqatli — bolalar bilan yaxshi ishlaydi', compatibility: ['Bolalar', 'PTSD', 'Autizm'] },
  { id: 'an3', name: 'Mushuk', species: 'Mushuk', breed: "Brytan qisqa tukli", age: '4 yosh', role: 'therapy' as const, training: 'Terapiya mushuk sertifikati', status: 'available' as const, emoji: '🐈', desc: "Tinch, ko'p his qiluvchi — idorada qolib yonida yotadi", compatibility: ['Yolg\'izlik', 'Xavotir', 'Keksalar'] },
  { id: 'an4', name: 'Sharik', species: 'It', breed: "Nemis cho'poni", age: '3 yosh', role: 'mobility' as const, training: "Harakatlanish yordami akademiyasi (Rossiya)", status: 'matched' as const, emoji: '🐕‍🦺', desc: "Kuchli va aqlli — aravachali foydalanuvchilarga", compatibility: ['Aravachada'] },
];

/* ── Therapy Programs ── */
const THERAPY_PROGRAMS = [
  { id: 'tp1', name: "It bilan yurish dasturi", type: 'Muntazam', schedule: 'Har hafta — shanba 10:00', location: 'Botanika bog\'i, Toshkent', participants: 12, facilitator: "Sabina veterinar", emoji: '🚶', targetGroup: "Har qanday nogironlik", fee: 'Bepul' },
  { id: 'tp2', name: 'Ot terapiyasi (Hippoterapiya)', type: 'Terapevtik', schedule: 'Har hafta — chorshanba, juma', location: "Chimgan, ot fermasi", participants: 8, facilitator: 'Dr. Anvar, terapevt', emoji: '🐴', targetGroup: "Cerebral falaj, DCP", fee: '100,000 so\'m/seans' },
  { id: 'tp3', name: 'Mushuklar bilan dam olish', type: 'Dam olish', schedule: 'Har kuni 14:00-17:00', location: "IMKON markazi, Toshkent", participants: 20, facilitator: 'Malika zoolog', emoji: '😸', targetGroup: "Xavotir, stress", fee: 'Bepul' },
  { id: 'tp4', name: "Delfin terapiyasi", type: 'Maxsus', schedule: 'Yozgi dastur — iyun-avgust', location: 'Akvapark, Toshkent', participants: 6, facilitator: 'Dr. Karim, neyrolog', emoji: '🐬', targetGroup: 'Autizm, DCP', fee: "250,000 so'm/seans" },
];

/* ── Vet Directory ── */
const VETS = [
  { id: 'v1', name: 'Dr. Saidov — Veterinar', clinic: 'Pet Life klinikasi', address: 'Toshkent, Mirzo Ulug\'bek', distance: '1.5 km', a11y: ['wheelchair', 'home_visit'], rating: 4.8, phone: '+998901234567', emoji: '🏥' },
  { id: 'v2', name: "Dr. Xolmatova — Veterinar", clinic: "Hayvonlar do'sti", address: "Toshkent, Yakkasaroy", distance: '3.2 km', a11y: ['wheelchair', 'home_visit', 'sliding_scale'], rating: 4.9, phone: '+998907654321', emoji: '🏥' },
];

/* ── Main Page ── */
export function PetTherapyPage() {
  const { t } = useTranslation();
  const [roleFilter, setRoleFilter] = useState('all');

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #7c2d12 0%, #9a3412 40%, #c2410c 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">🐾</span>
          <Badge variant="warning" size="sm" className="bg-orange-400/20 text-orange-200 border-orange-400/30">Hayvonlar</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Hayvonlar Terapiyasi va Xizmatchi Hayvonlar</h1>
        <p className="text-orange-200 max-w-2xl text-sm">
          Hayvonlar davolaydi. Xizmatchi itlar, terapiya hayvonlari, hamroh hayvonlar — nogironlar hayotini
          boyitish va mustaqillikni kuchaytirish uchun infrastruktura.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white"><Search className="h-4 w-4" /> Hayvon topish</Button>
          <Button variant="outline" className="border-orange-400/50 text-orange-200 hover:bg-orange-400/10"><Calendar className="h-4 w-4" /> Terapiya seanssi</Button>
        </div>
      </div>

      {/* Service Types */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
          <span className="text-lg">🐕‍🦺</span> Xizmatchi hayvon turlari
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {SERVICE_TYPES.map(st => (
            <button key={st.key} onClick={() => setRoleFilter(st.key === roleFilter ? 'all' : st.key)} className={cn('p-3 rounded-xl border text-center transition-all', roleFilter === st.key ? 'ring-2 ring-orange-400 border-orange-200' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-xl">{st.emoji}</span>
              <div className="font-medium text-xs mt-1" style={{ color: 'var(--theme-text)' }}>{st.label}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{st.count} mavjud</div>
            </button>
          ))}
        </div>
      </div>

      {/* Animals */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-orange-50"><Heart className="h-5 w-5 text-orange-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Mavjud hayvonlar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sizga mos hayvonni toping</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            {ANIMALS.filter(a => roleFilter === 'all' || a.role === roleFilter).map(a => (
              <div key={a.id} className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="h-28 flex items-center justify-center text-5xl" style={{ background: 'linear-gradient(135deg, #fff7ed, #fed7aa)' }}>
                  {a.emoji}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{a.name}</h3>
                    <Badge variant={a.status === 'available' ? 'success' : 'info'} size="sm">
                      {a.status === 'available' ? 'Mavjud' : 'Moslashtirilgan'}
                    </Badge>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{a.breed} • {a.age} • {a.species}</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>{a.desc}</p>
                  <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>📋 {a.training}</div>
                  <div className="flex flex-wrap gap-1 mt-2">{a.compatibility.map(c => <Badge key={c} variant="info" size="sm">{c}</Badge>)}</div>
                  {a.status === 'available' && <Button variant="outline" className="w-full mt-3 text-xs"><Heart className="h-3.5 w-3.5" /> Ariza berish</Button>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Therapy Programs */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-emerald-50"><Sparkles className="h-5 w-5 text-emerald-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Terapiya dasturlari</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hayvonlar bilan shifobaxsh seansslar</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {THERAPY_PROGRAMS.map(tp => (
              <div key={tp.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{tp.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{tp.name}</h3>
                      <Badge variant="info" size="sm">{tp.type}</Badge>
                    </div>
                    <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                      📅 {tp.schedule} • 📍 {tp.location}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                      👩‍⚕️ {tp.facilitator} • 👥 {tp.participants} ishtirokchi • 🎯 {tp.targetGroup}
                    </div>
                    <div className="text-xs mt-0.5 font-medium" style={{ color: tp.fee === 'Bepul' ? '#059669' : 'var(--theme-text-secondary)' }}>
                      💰 {tp.fee}
                    </div>
                  </div>
                  <Button variant="outline" className="text-xs shrink-0"><Calendar className="h-3.5 w-3.5" /> Yozilish</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rights & Veterinary */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Legal Rights */}
        <Card>
          <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-blue-50"><FileText className="h-5 w-5 text-blue-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Huquqiy asoslar</h2></div></div></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { right: "Xizmatchi hayvon jamoat transportida", status: '✅ Qonuniy' },
                { right: "Xizmatchi hayvon uy-joy ijarasida", status: '✅ Qonuniy' },
                { right: "Xizmatchi hayvon aviareysda", status: '⚠️ Avialiniyaga bog\'liq' },
                { right: "Terapiya hayvon — jamoat joylari", status: '❌ Qonun hali yo\'q' },
                { right: "Ish joyida xizmatchi hayvon", status: '✅ Ish beruvchi majburiy' },
              ].map((r, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg text-xs" style={{ background: 'var(--theme-surface-2)', color: 'var(--theme-text-secondary)' }}>
                  <span>{r.status}</span><span style={{ color: 'var(--theme-text)' }}>{r.right}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Veterinary */}
        <Card>
          <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-green-50"><Activity className="h-5 w-5 text-green-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Qulay veterinarlar</h2></div></div></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {VETS.map(v => (
                <div key={v.id} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{v.name}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{v.clinic} • {v.address} • {v.distance}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-0.5 text-xs"><Star className="h-3 w-3 text-amber-500 fill-amber-500" /> {v.rating}</span>
                    {v.a11y.map(a => <Badge key={a} variant="info" size="sm">{a === 'wheelchair' ? '♿' : a === 'home_visit' ? '🏠 Uyga' : '💰 Arzon'}</Badge>)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Adoption */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-rose-50"><Home className="h-5 w-5 text-rose-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Farzandlikka olish</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Boshpanalardan — nogironlarga mos hayvonlar</p></div></div></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { name: 'Toshba', species: "It", breed: "Aralash", age: '2 yosh', trained: true, fee: "100,000 so'm", emoji: '🐕' },
              { name: 'Pushok', species: 'Mushuk', breed: "Fors", age: '1 yosh', trained: false, fee: 'Bepul', emoji: '🐈' },
              { name: 'Buddy', species: 'It', breed: "Korgi", age: '3 yosh', trained: true, fee: "150,000 so'm", emoji: '🐕' },
            ].map((a, i) => (
              <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <span className="text-3xl">{a.emoji}</span>
                <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{a.name}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{a.breed} • {a.age}</div>
                {a.trained && <Badge variant="success" size="sm" className="mt-1">Trenirovka qilingan</Badge>}
                <div className="text-xs mt-1 font-medium" style={{ color: a.fee === 'Bepul' ? '#059669' : 'var(--theme-text)' }}>{a.fee}</div>
                <Button variant="outline" className="w-full mt-2 text-xs"><Heart className="h-3.5 w-3.5" /> Ko'rish</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Culture */}
      <Card><CardContent className="py-4"><div className="flex items-start gap-3"><Shield className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" /><div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}><p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Madaniy sezgirlik</p><p>IMKON diniy va madaniy kontekstni hurmat qiladi. Islom an'analariga ko'ra itlar bilan munosabat maxsus ko'rib chiqiladi. Biz xizmatchi hayvonlarning zaruriy tibbiy jihatlarini ta'kidlaymiz va jamoatchilik ta'limiga e'tibor qaratamiz. Har bir inson o'z qaroriga hurmat ko'rsatiladi.</p></div></div></CardContent></Card>
    </div>
  );
}
