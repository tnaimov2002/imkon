import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Database, Download, FileJson, FileSpreadsheet, FileText, FolderArchive,
  Eye, Trash2, Shield, Lock, AlertTriangle, CheckCircle2, Clock,
  Upload, FileUp, HardDrive, BarChart3, Users, Heart, GraduationCap,
  Briefcase, MessageSquare, Brain, Globe, ChevronRight, RefreshCw,
  Ban, Settings, Calendar, Search, Filter, X,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Data Categories ── */
const DATA_CATEGORIES = [
  { key: 'identity', label: "Shaxsiy ma'lumotlar", icon: Users, emoji: '🪪', count: 12, size: '2.3 KB', description: "Ism, email, telefon, tug'ilgan sana, manzil" },
  { key: 'disability', label: "Nogironlik ma'lumotlari", icon: Shield, emoji: '♿', count: 5, size: '8.1 KB', description: "VITEK guvohnomasi, toifa, moslashuvlar" },
  { key: 'health', label: "Tibbiy ma'lumotlar", icon: Heart, emoji: '🏥', count: 34, size: '156 KB', description: "Tibbiy yozuvlar, uchrashuvlar, dorilar" },
  { key: 'social', label: "Ijtimoiy ma'lumotlar", icon: MessageSquare, emoji: '💬', count: 128, size: '45 KB', description: "Forum postlari, xabarlar, izohlar" },
  { key: 'education', label: "Ta'lim ma'lumotlari", icon: GraduationCap, emoji: '📚', count: 15, size: '12 KB', description: "Kurslar, sertifikatlar, baholar" },
  { key: 'employment', label: "Ish ma'lumotlari", icon: Briefcase, emoji: '💼', count: 8, size: '23 KB', description: "CV, arizalar, ish beruvchi bilan aloqalar" },
  { key: 'financial', label: "Moliyaviy ma'lumotlar", icon: BarChart3, emoji: '💳', count: 22, size: '5 KB', description: "Obunalar, xaridlar, donatsiyalar" },
  { key: 'behavioral', label: "Xulq-atvor ma'lumotlari", icon: Search, emoji: '📊', count: 450, size: '18 KB', description: "Kirish tarixi, qidiruv, foydalanish" },
  { key: 'ai', label: "AI ma'lumotlar", icon: Brain, emoji: '🤖', count: 67, size: '89 KB', description: "Mentor suhbatlari, tavsiyalar, raqamli egizak" },
  { key: 'thirdparty', label: "Tashqi ma'lumotlar", icon: Globe, emoji: '🔗', count: 3, size: '1 KB', description: "Bog'langan hisoblar, import qilingan" },
];

/* ── Export Status ── */
interface ExportRequest {
  id: string;
  type: string;
  format: string;
  status: 'pending' | 'processing' | 'ready' | 'downloaded' | 'expired';
  requestedAt: string;
  readyAt?: string;
  sizeMB?: number;
  expiresAt?: string;
}

const MOCK_EXPORTS: ExportRequest[] = [
  { id: 'e1', type: "To'liq eksport", format: 'ZIP', status: 'ready', requestedAt: '2026-04-20', readyAt: '2026-04-20', sizeMB: 12.4, expiresAt: '2026-04-27' },
  { id: 'e2', type: "Tibbiy ma'lumotlar", format: 'PDF', status: 'downloaded', requestedAt: '2026-04-15', readyAt: '2026-04-15', sizeMB: 3.1 },
];

/* ── Data Transparency Dashboard ── */
function DataTransparencyDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50"><Eye className="h-5 w-5 text-blue-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ma'lumotlar shaffofligi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>IMKON sizning qanday ma'lumotlaringizni saqlaydi</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "Jami yozuvlar", value: DATA_CATEGORIES.reduce((s, c) => s + c.count, 0).toLocaleString(), icon: Database },
            { label: "Umumiy hajm", value: "360 KB", icon: HardDrive },
            { label: "Toifalar", value: DATA_CATEGORIES.length.toString(), icon: Filter },
          ].map((s, i) => (
            <div key={i} className="p-3 rounded-xl text-center" style={{ background: 'var(--theme-surface-2)' }}>
              <s.icon className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <div className="font-bold text-lg" style={{ color: 'var(--theme-text)' }}>{s.value}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Category Grid */}
        <div className="space-y-2">
          {DATA_CATEGORIES.map(cat => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(selectedCategory === cat.key ? null : cat.key)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:shadow-sm"
              style={{ borderColor: selectedCategory === cat.key ? 'var(--theme-primary)' : 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <span className="text-xl">{cat.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{cat.label}</div>
                <div className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>{cat.description}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>{cat.count}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cat.size}</div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-text-muted)', transform: selectedCategory === cat.key ? 'rotate(90deg)' : undefined, transition: 'transform 0.2s' }} />
            </button>
          ))}
        </div>

        {selectedCategory && (
          <div className="mt-3 p-4 rounded-xl border" style={{ borderColor: 'var(--theme-primary)', background: 'var(--theme-primary-light)' }}>
            <h3 className="font-medium text-sm mb-2" style={{ color: 'var(--theme-text)' }}>
              {DATA_CATEGORIES.find(c => c.key === selectedCategory)?.label} — batafsil
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface)' }}>
                <div style={{ color: 'var(--theme-text-muted)' }}>Nima saqlanadi</div>
                <div style={{ color: 'var(--theme-text)' }}>{DATA_CATEGORIES.find(c => c.key === selectedCategory)?.description}</div>
              </div>
              <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface)' }}>
                <div style={{ color: 'var(--theme-text-muted)' }}>Nima uchun</div>
                <div style={{ color: 'var(--theme-text)' }}>Platformani ishlashi va sizga xizmat ko'rsatish uchun</div>
              </div>
              <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface)' }}>
                <div style={{ color: 'var(--theme-text-muted)' }}>Qancha saqlanadi</div>
                <div style={{ color: 'var(--theme-text)' }}>Hisob faol bo'lgunicha yoki siz o'chirguningizcha</div>
              </div>
              <div className="p-2 rounded-lg" style={{ background: 'var(--theme-surface)' }}>
                <div style={{ color: 'var(--theme-text-muted)' }}>Kim ko'radi</div>
                <div style={{ color: 'var(--theme-text)' }}>Faqat siz va ruxsat berilgan shaxslar</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Export Flow ── */
function DataExportFlow() {
  const [step, setStep] = useState(1);
  const [scope, setScope] = useState<string[]>(['all']);
  const [format, setFormat] = useState('zip');

  const formats = [
    { key: 'json', label: 'JSON', icon: FileJson, desc: "Texnik foydalanuvchilar uchun to'liq mashinada o'qiladigan format" },
    { key: 'csv', label: 'CSV', icon: FileSpreadsheet, desc: 'Excel va Google Sheets\'da ochish uchun jadvallar' },
    { key: 'pdf', label: 'PDF', icon: FileText, desc: "Shifokor, advokat va oilaga ko'rsatish uchun" },
    { key: 'zip', label: 'ZIP Arxiv', icon: FolderArchive, desc: "Barcha formatlar + media fayllar to'liq paket" },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-50"><Download className="h-5 w-5 text-green-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ma'lumotlarni eksport qilish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Barcha ma'lumotlaringizni yuklab oling</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold', s <= step ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400')}>{s}</div>
              {s < 3 && <div className={cn('w-8 h-0.5', s < step ? 'bg-blue-500' : 'bg-gray-200')} />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <h3 className="font-medium" style={{ color: 'var(--theme-text)' }}>Eksport doirasini tanlang</h3>
            <button onClick={() => setScope(['all'])} className={cn('w-full p-3 rounded-xl border text-left', scope.includes('all') ? 'ring-2 ring-blue-400' : '')} style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>📦 Barcha ma'lumotlar</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Platformadagi barcha ma'lumotlaringiz</div>
            </button>
            <div className="grid grid-cols-2 gap-2">
              {DATA_CATEGORIES.slice(0, 6).map(cat => (
                <button
                  key={cat.key}
                  onClick={() => { setScope(prev => prev.includes('all') ? [cat.key] : prev.includes(cat.key) ? prev.filter(s => s !== cat.key) : [...prev, cat.key]); }}
                  className={cn('p-3 rounded-xl border text-left', scope.includes(cat.key) && !scope.includes('all') ? 'ring-2 ring-blue-400' : '')}
                  style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
                >
                  <span className="text-lg">{cat.emoji}</span>
                  <div className="text-xs font-medium mt-1" style={{ color: 'var(--theme-text)' }}>{cat.label}</div>
                </button>
              ))}
            </div>
            <Button onClick={() => setStep(2)} className="w-full mt-3">Keyingi <ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h3 className="font-medium" style={{ color: 'var(--theme-text)' }}>Formatni tanlang</h3>
            {formats.map(f => (
              <button
                key={f.key}
                onClick={() => setFormat(f.key)}
                className={cn('w-full p-3 rounded-xl border text-left flex items-center gap-3', format === f.key ? 'ring-2 ring-blue-400' : '')}
                style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
              >
                <f.icon className="h-5 w-5 text-blue-500 shrink-0" />
                <div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{f.label}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{f.desc}</div>
                </div>
                {format === f.key && <CheckCircle2 className="h-5 w-5 text-blue-500 ml-auto shrink-0" />}
              </button>
            ))}
            <div className="flex gap-2 mt-3">
              <Button variant="outline" onClick={() => setStep(1)}>Orqaga</Button>
              <Button onClick={() => setStep(3)} className="flex-1">Eksport qilish <Download className="h-4 w-4" /></Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--theme-text)' }}>Eksport so'rovi yuborildi!</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>Ma'lumotlaringiz tayyorlanmoqda. Tayyor bo'lganda xabar beramiz.</p>
            <div className="p-3 rounded-xl" style={{ background: 'var(--theme-surface-2)' }}>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><div style={{ color: 'var(--theme-text-muted)' }}>Hajm (taxminan)</div><div className="font-medium" style={{ color: 'var(--theme-text)' }}>~12 MB</div></div>
                <div><div style={{ color: 'var(--theme-text-muted)' }}>Vaqt (taxminan)</div><div className="font-medium" style={{ color: 'var(--theme-text)' }}>~5 daqiqa</div></div>
                <div><div style={{ color: 'var(--theme-text-muted)' }}>Muddati</div><div className="font-medium" style={{ color: 'var(--theme-text)' }}>7 kun</div></div>
              </div>
            </div>
            <Button variant="outline" onClick={() => setStep(1)} className="mt-4">Yangi eksport</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Deletion Flow ── */
function DataDeletion() {
  const [deleteType, setDeleteType] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-50"><Trash2 className="h-5 w-5 text-red-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ma'lumotlarni o'chirish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Unutilish huquqi — ma'lumotlaringizni o'chiring</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { key: 'specific', label: "Ma'lum elementlarni", desc: 'Bitta post, xabar yoki izohni', icon: '🎯' },
            { key: 'category', label: 'Toifani o\'chirish', desc: "Bir toifadagi barcha ma'lumotlarni", icon: '📁' },
            { key: 'account', label: 'Hisobni butunlay', desc: "Barcha ma'lumotlarni va hisobni o'chirish", icon: '⚠️' },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setDeleteType(opt.key)}
              className={cn('w-full p-4 rounded-xl border text-left transition-all', deleteType === opt.key ? 'ring-2 ring-red-400 border-red-200' : '')}
              style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{opt.icon}</span>
                <div>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{opt.label}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{opt.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-xs text-amber-800">
              <p className="font-medium mb-1">O'chirish qoidalari:</p>
              <ul className="space-y-0.5 list-disc list-inside">
                <li>30 kun ichida bekor qilish mumkin (yumshoq o'chirish)</li>
                <li>30 kundan keyin qaytarib bo'lmaydi</li>
                <li>Qonuniy saqlanishi kerak bo'lgan ma'lumotlar saqlanadi</li>
                <li>O'chirishdan oldin eksport qilishni tavsiya etamiz</li>
              </ul>
            </div>
          </div>
        </div>

        {deleteType && (
          <Button variant="outline" className="mt-3 w-full border-red-200 text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" /> O'chirishni boshlash
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Processing Restrictions ── */
function ProcessingRestrictions() {
  const [restrictions, setRestrictions] = useState<Record<string, boolean>>({
    ai_training: false, research: false, marketing: true, personalization: false, data_sharing: true,
  });

  const toggleRestriction = (key: string) => {
    setRestrictions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50"><Ban className="h-5 w-5 text-purple-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Qayta ishlash cheklovlari</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ma'lumotlaringiz qanday ishlatilishini nazorat qiling</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { key: 'ai_training', label: 'AI o\'qitish', desc: "Ma'lumotlaringiz AI modellarini o'qitish uchun ishlatilmasin", icon: '🤖' },
            { key: 'research', label: "Tadqiqot", desc: "Umumlashtirilgan tadqiqotlarga kiritilmasin", icon: '🔬' },
            { key: 'marketing', label: "Marketing", desc: "Reklama xabarlari va taklif emaillarini olmasin", icon: '📧' },
            { key: 'personalization', label: "Shaxsiylashtirish", desc: "AI tavsiyalari va moslashtirilgan kontent yo'q", icon: '🎯' },
            { key: 'data_sharing', label: "Ma'lumot almashish", desc: "Hamkorlar bilan ulashilmasin", icon: '🔗' },
          ].map(r => (
            <div key={r.key} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <span className="text-lg">{r.icon}</span>
              <div className="flex-1">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{r.label}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{r.desc}</div>
              </div>
              <button
                onClick={() => toggleRestriction(r.key)}
                className={cn('w-12 h-7 rounded-full flex items-center px-1 transition-colors',
                  restrictions[r.key] ? 'bg-red-500 justify-end' : 'bg-gray-200 justify-start'
                )}
                role="switch"
                aria-checked={restrictions[r.key]}
                aria-label={r.label}
              >
                <div className="w-5 h-5 rounded-full bg-white shadow" />
              </button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Data Import ── */
function DataImport() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-50"><Upload className="h-5 w-5 text-teal-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ma'lumot import qilish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Boshqa platformalardan ma'lumotlaringizni olib keling</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { type: 'Tibbiy yozuvlar', desc: 'PDF import — kasalxona tizimlari', icon: '🏥', format: 'PDF' },
            { type: 'Ish tarixi', desc: 'LinkedIn yoki rezyume yuklash', icon: '💼', format: 'PDF/JSON' },
            { type: "Ta'lim hujjatlari", desc: 'Sertifikatlar va diplomlar', icon: '🎓', format: 'PDF' },
            { type: 'Kontaktlar', desc: 'Telefon yoki Google kontaktlari', icon: '📇', format: 'vCard/CSV' },
          ].map((item, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{item.icon}</span>
                <h3 className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{item.type}</h3>
              </div>
              <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{item.desc}</p>
              <Button variant="outline" className="w-full"><FileUp className="h-4 w-4" /> Yuklash ({item.format})</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Previous Exports ── */
function PreviousExports({ exports }: { exports: ExportRequest[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100"><Clock className="h-5 w-5 text-gray-600" /></div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Avvalgi eksportlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Tayyorlangan va yuklab olingan eksportlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {exports.map(exp => (
            <div key={exp.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <FolderArchive className="h-5 w-5 text-blue-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{exp.type} ({exp.format})</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{exp.requestedAt} • {exp.sizeMB} MB</div>
              </div>
              <Badge variant={exp.status === 'ready' ? 'success' : exp.status === 'processing' ? 'warning' : 'info'} size="sm">
                {exp.status === 'ready' ? 'Tayyor' : exp.status === 'processing' ? 'Tayyorlanmoqda' : exp.status === 'downloaded' ? 'Yuklangan' : exp.status}
              </Badge>
              {exp.status === 'ready' && (
                <Button variant="outline" className="shrink-0"><Download className="h-4 w-4" /></Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function DataPortabilityPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Database className="h-7 w-7 text-emerald-500" />
          Ma'lumotlar huquqlari
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          Ma'lumotlaringiz ustidan to'liq nazorat — ko'rish, eksport, tuzatish, o'chirish
        </p>
      </div>

      {/* User Rights Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: '👁️', label: "Ko'rish huquqi", desc: "Nima saqlanganini bilish" },
          { icon: '📦', label: "Eksport huquqi", desc: "Yuklab olish va ko'chirish" },
          { icon: '✏️', label: "Tuzatish huquqi", desc: "Xatolarni to'g'rilash" },
          { icon: '🗑️', label: "O'chirish huquqi", desc: "Unutilish huquqi" },
        ].map((right, i) => (
          <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{right.icon}</span>
            <div className="font-medium text-sm mt-2" style={{ color: 'var(--theme-text)' }}>{right.label}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{right.desc}</div>
          </div>
        ))}
      </div>

      {/* Data Transparency */}
      <DataTransparencyDashboard />

      {/* Export Flow */}
      <DataExportFlow />

      {/* Previous Exports */}
      <PreviousExports exports={MOCK_EXPORTS} />

      {/* Processing Restrictions */}
      <ProcessingRestrictions />

      {/* Deletion */}
      <DataDeletion />

      {/* Import */}
      <DataImport />

      {/* Legal Notice */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Qonuniy asoslar</p>
              <p>O'zbekiston Respublikasi "Shaxsga doir ma'lumotlar to'g'risida"gi qonuni va GDPR tamoyillariga muvofiq, sizning ma'lumotlaringiz faqat sizning roziligingiz bilan qayta ishlanadi. Savollar uchun: data@imkon.uz</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
