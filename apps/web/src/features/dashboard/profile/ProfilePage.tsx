import { useState, useCallback, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  User, Shield, Briefcase, Award, Link2, Heart,
  Camera, Save, CheckCircle, AlertTriangle,
  ChevronRight, Download, Trash2, Key,
  Smartphone, Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Tabs } from '@/components/ui/Tabs';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';

/* ── Uzbekistan regions ── */
const UZ_REGIONS = [
  { value: 'tashkent_city', label: 'Toshkent shahri' },
  { value: 'tashkent', label: 'Toshkent viloyati' },
  { value: 'andijan', label: 'Andijon viloyati' },
  { value: 'bukhara', label: "Buxoro viloyati" },
  { value: 'fergana', label: "Farg'ona viloyati" },
  { value: 'jizzakh', label: 'Jizzax viloyati' },
  { value: 'khorezm', label: 'Xorazm viloyati' },
  { value: 'namangan', label: 'Namangan viloyati' },
  { value: 'navoi', label: 'Navoiy viloyati' },
  { value: 'kashkadarya', label: 'Qashqadaryo viloyati' },
  { value: 'samarkand', label: 'Samarqand viloyati' },
  { value: 'sirdarya', label: 'Sirdaryo viloyati' },
  { value: 'surkhandarya', label: 'Surxondaryo viloyati' },
  { value: 'karakalpakstan', label: "Qoraqalpog'iston Respublikasi" },
];

const DISABILITY_CATEGORIES = [
  { id: 'visual', label: "Ko'rish" },
  { id: 'hearing', label: "Eshitish" },
  { id: 'motor', label: "Harakat" },
  { id: 'cognitive', label: "Kognitiv" },
  { id: 'speech', label: "Nutq" },
  { id: 'chronic', label: "Surunkali kasallik" },
];

const DISABILITY_GROUPS = [
  { value: 'I', label: "I guruh" },
  { value: 'II', label: "II guruh" },
  { value: 'III', label: "III guruh" },
  { value: 'child', label: "Nogironligi bo'lgan bola" },
];

const MOBILITY_AIDS = [
  'Nogironlar aravachasi', 'Tayoqcha', "Qo'ltiqtayoq", 'Yurgizgich',
  'Protez', 'Eshitish apparati', 'Braille displeyi', "Ekran o'quvchi",
];

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Personal info state
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name ?? '');
  const [phone, setPhone] = useState(user?.user_metadata?.phone ?? '');
  const [bio, setBio] = useState('');
  const [region, setRegion] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');

  // Disability state
  const [disabilityCategories, setDisabilityCategories] = useState<string[]>([]);
  const [disabilityGroup, setDisabilityGroup] = useState('');
  const [mobilityAids, setMobilityAids] = useState<string[]>([]);

  // Career state
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState('');

  const handleSave = useCallback(async () => {
    setSaveState('saving');
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          phone,
          bio,
          region,
          gender,
          date_of_birth: dob,
          disability_categories: disabilityCategories,
          disability_group: disabilityGroup,
          mobility_aids: mobilityAids,
          cv_headline: headline,
          cv_summary: summary,
          cv_skills: skills,
        },
      });
      if (error) throw error;
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 3000);
    } catch (err) {
      console.error('Failed to save profile:', err);
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 5000);
    }
  }, [fullName, phone, bio, region, gender, dob, disabilityCategories, disabilityGroup, mobilityAids, headline, summary, skills]);

  const toggleCategory = (id: string) => {
    setDisabilityCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const toggleAid = (aid: string) => {
    setMobilityAids((prev) =>
      prev.includes(aid) ? prev.filter((a) => a !== aid) : [...prev, aid]
    );
  };

  /* ── Tab content builders ── */
  const personalTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#0050b3]/10 flex items-center justify-center text-[#0050b3] text-2xl font-bold">
            {fullName ? fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <Button variant="outline" size="sm">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Rasm yuklash
            </Button>
            <p className="text-xs text-gray-400 mt-1">JPG, PNG · Max 5MB</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="To'liq ism" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ism va familiya" />
          <Input label="Email" value={user?.email ?? ''} disabled />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Tug'ilgan sana" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          <Select label="Jins" value={gender} onChange={(e) => setGender(e.target.value)} options={[{ value: '', label: "Tanlang" }, { value: 'male', label: "Erkak" }, { value: 'female', label: "Ayol" }, { value: 'other', label: "Boshqa" }, { value: 'prefer_not', label: "Aytishni istamamayman" }]} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Telefon" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 XX XXX XX XX" />
          <Select label="Viloyat" value={region} onChange={(e) => setRegion(e.target.value)} options={[{ value: '', label: "Viloyatni tanlang" }, ...UZ_REGIONS]} />
        </div>
        <Textarea label="O'zim haqimda" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} placeholder="Qisqacha o'zingiz haqingizda yozing..." helperText={`${bio.length}/500`} />
        <Select label="Interfeys tili" options={[{ value: 'uz', label: "O'zbekcha (lotin)" }, { value: 'uz-cyrl', label: "Ўзбекча (кирилл)" }, { value: 'ru', label: "Русский" }, { value: 'en', label: "English" }]} />
      </CardContent>
    </Card>
  );

  const disabilityTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-6">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Nogironlik toifalari</p>
          <div className="flex flex-wrap gap-2">
            {DISABILITY_CATEGORIES.map(({ id, label }) => (
              <button key={id} type="button" onClick={() => toggleCategory(id)} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors min-h-[44px] ${disabilityCategories.includes(id) ? 'bg-[#0050b3] text-white border-[#0050b3]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`} aria-pressed={disabilityCategories.includes(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <Select label="Nogironlik guruhi" value={disabilityGroup} onChange={(e) => setDisabilityGroup(e.target.value)} options={[{ value: '', label: "Guruhni tanlang" }, ...DISABILITY_GROUPS]} />
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Harakatlanish vositalari</p>
          <div className="flex flex-wrap gap-2">
            {MOBILITY_AIDS.map((aid) => (
              <button key={aid} type="button" onClick={() => toggleAid(aid)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors min-h-[36px] ${mobilityAids.includes(aid) ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`} aria-pressed={mobilityAids.includes(aid)}>
                {aid}
              </button>
            ))}
          </div>
        </div>
        <Input label="VITEK guvohnoma raqami" placeholder="Guvohnoma raqamini kiriting" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Berilgan sana" type="date" />
          <Input label="Amal qilish muddati" type="date" />
        </div>
      </CardContent>
    </Card>
  );

  const careerTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-6">
        <Input label="Sarlavha" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="masalan: Frontend dasturchisi · 3 yillik tajriba" />
        <Textarea label="Qisqacha ma'lumot" value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} placeholder="Professional tajribangiz haqida qisqacha yozing..." />
        <Input label="Ko'nikmalar" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="JavaScript, Figma, Ingliz tili... (vergul bilan ajrating)" helperText="Vergul bilan ajratib yozing" />
        <div className="flex gap-3">
          <Button variant="outline"><Download className="h-4 w-4" aria-hidden="true" /> PDF yuklab olish</Button>
          <Button variant="outline">✨ AI bilan yaxshilash</Button>
        </div>
      </CardContent>
    </Card>
  );

  const achievementsTab: ReactNode = (
    <Card>
      <CardContent className="pt-6">
        <div className="text-center py-12 text-gray-400">
          <Award className="h-12 w-12 mx-auto mb-3 opacity-30" aria-hidden="true" />
          <p className="text-lg font-medium">Hali yutuqlar yo'q</p>
          <p className="text-sm mt-1">Kurslarni tamomlab sertifikatlar to'plang</p>
          <Button variant="outline" className="mt-4">Kurslarni ko'rish <ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
        </div>
      </CardContent>
    </Card>
  );

  const securityTab: ReactNode = (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Key className="h-5 w-5" aria-hidden="true" /> Parolni o'zgartirish</h3>
          <Input label="Joriy parol" type="password" placeholder="••••••••" />
          <Input label="Yangi parol" type="password" placeholder="Kamida 8 ta belgi" />
          <Input label="Yangi parolni tasdiqlash" type="password" placeholder="Qayta kiriting" />
          <Button size="sm">Parolni yangilash</Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Smartphone className="h-5 w-5" aria-hidden="true" /> Faol seanslar</h3>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">Joriy qurilma</p>
              <p className="text-xs text-green-600">Chrome · Windows · Toshkent</p>
            </div>
            <Badge variant="success">Faol</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Download className="h-5 w-5" aria-hidden="true" /> Ma'lumotlarni boshqarish</h3>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" aria-hidden="true" /> Ma'lumotlarimni yuklab olish</Button>
          <div className="border-t pt-4">
            <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden="true" /> Hisobimni o'chirish</Button>
            <p className="text-xs text-gray-400 mt-1">30 kunlik kutish muddati. O'chirish qaytarib bo'lmaydi.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const connectionsTab: ReactNode = (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Globe className="h-5 w-5" aria-hidden="true" /> Ijtimoiy tarmoqlar</h3>
        {[
          { name: 'Telegram', connected: false },
          { name: 'Google', connected: true },
        ].map(({ name, connected }) => (
          <div key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium">{name}</span>
            {connected ? <Badge variant="success">Ulangan</Badge> : <Button variant="outline" size="sm">Ulash</Button>}
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const tabItems = [
    { id: 'personal', label: 'Shaxsiy', icon: <User className="h-4 w-4" aria-hidden="true" />, content: personalTab },
    { id: 'disability', label: 'Nogironlik', icon: <Heart className="h-4 w-4" aria-hidden="true" />, content: disabilityTab },
    { id: 'career', label: 'Kasb', icon: <Briefcase className="h-4 w-4" aria-hidden="true" />, content: careerTab },
    { id: 'achievements', label: 'Yutuqlar', icon: <Award className="h-4 w-4" aria-hidden="true" />, content: achievementsTab },
    { id: 'security', label: 'Xavfsizlik', icon: <Shield className="h-4 w-4" aria-hidden="true" />, content: securityTab },
    { id: 'connections', label: 'Ulanishlar', icon: <Link2 className="h-4 w-4" aria-hidden="true" />, content: connectionsTab },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <User className="h-7 w-7 text-[#0050b3]" aria-hidden="true" />
            {t('nav.profile', { defaultValue: 'Profil' })}
          </h1>
          <p className="text-gray-500 mt-1">Shaxsiy ma'lumotlaringizni boshqaring</p>
        </div>
        <Button onClick={handleSave} isLoading={saveState === 'saving'} disabled={saveState === 'saving'}>
          {saveState === 'saved' ? (
            <><CheckCircle className="h-4 w-4" aria-hidden="true" /> Saqlandi</>
          ) : saveState === 'error' ? (
            <><AlertTriangle className="h-4 w-4" aria-hidden="true" /> Xatolik</>
          ) : (
            <><Save className="h-4 w-4" aria-hidden="true" /> Saqlash</>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs items={tabItems} ariaLabel="Profil bo'limlari" defaultTab="personal" />
    </div>
  );
}
