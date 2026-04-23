import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users, UserPlus, Shield, Baby, Heart, Building2, Briefcase,
  Scale, Scroll, ArrowRightLeft, Clock, ChevronDown, AlertTriangle,
  CheckCircle2, Eye, EyeOff, Lock, Unlock, Plus, X, History,
  UserCheck, Settings, KeyRound, FileText, Sparkles, Crown,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';

/* ── Relationship Types ── */
interface AccountRelationship {
  id: string;
  type: 'parent_child' | 'guardian_ward' | 'caregiver' | 'business_operator' | 'professional_service' | 'legacy_contact';
  targetName: string;
  targetAvatar: string;
  status: 'active' | 'pending' | 'expired' | 'revoked';
  permissions: string[];
  grantedAt: string;
  expiresAt?: string;
}

interface DelegationRequest {
  id: string;
  requesterName: string;
  permissions: string[];
  purpose: string;
  duration: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

/* ── Mock Data ── */
const MOCK_RELATIONSHIPS: AccountRelationship[] = [
  { id: '1', type: 'parent_child', targetName: 'Bobur (Farzand)', targetAvatar: '👦', status: 'active', permissions: ['view_profile', 'edit_profile', 'view_medical', 'education'], grantedAt: '2025-06-15', expiresAt: undefined },
  { id: '2', type: 'caregiver', targetName: 'Zulfiya (Parvarishchi)', targetAvatar: '👩‍⚕️', status: 'active', permissions: ['view_profile', 'view_medical', 'appointments'], grantedAt: '2026-01-10', expiresAt: '2026-07-10' },
];

const MOCK_DELEGATIONS: DelegationRequest[] = [
  { id: 'd1', requesterName: 'Dr. Karimova', permissions: ['view_medical', 'edit_medical'], purpose: 'Tibbiy ko\'rik uchun', duration: '30 kun', status: 'pending', createdAt: '2026-04-20' },
];

const SWITCH_HISTORY = [
  { from: 'Asosiy hisob', to: 'Bobur (Farzand)', time: '2 soat oldin', reason: 'Kurs ro\'yxatdan o\'tkazish' },
  { from: 'Bobur (Farzand)', to: 'Asosiy hisob', time: '1 soat oldin', reason: '' },
];

const RELATIONSHIP_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; description: string; emoji: string }> = {
  parent_child: { label: 'Ota-ona / Farzand', icon: Baby, color: 'blue', description: 'Farzandingiz hisobini boshqaring', emoji: '👶' },
  guardian_ward: { label: 'Vasiy / Qaramog\'', icon: Shield, color: 'purple', description: 'Rasmiy vasiylik asosida boshqarish', emoji: '🛡️' },
  caregiver: { label: 'Parvarishchi', icon: Heart, color: 'rose', description: 'Ruxsat etilgan amallarni bajarish', emoji: '💊' },
  business_operator: { label: 'Biznes operator', icon: Building2, color: 'emerald', description: 'Tashkilot hisobini boshqarish', emoji: '🏢' },
  professional_service: { label: 'Professional xizmat', icon: Briefcase, color: 'amber', description: 'Shifokor, advokat, terapevt', emoji: '👨‍⚕️' },
  legacy_contact: { label: 'Meros aloqasi', icon: Scroll, color: 'gray', description: 'Foydalanuvchi vafotidan keyin', emoji: '📜' },
};

const PERMISSION_LABELS: Record<string, string> = {
  view_profile: "Profilni ko'rish",
  edit_profile: 'Profilni tahrirlash',
  view_medical: "Tibbiy ma'lumotlarni ko'rish",
  edit_medical: "Tibbiy ma'lumotlarni tahrirlash",
  view_finances: "Moliyaviy ma'lumot",
  make_purchases: 'Xaridlar qilish',
  access_messages: "Xabarlarni o'qish",
  medical_appointments: 'Tibbiy uchrashuvlar',
  education: "Ta'lim boshqaruvi",
  employment: 'Ish joylari',
  appointments: 'Uchrashuvlar',
  full_access: "To'liq kirish",
};

/* ── Account Switcher Component ── */
function AccountSwitcher({ relationships }: { relationships: AccountRelationship[] }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeAccount, setActiveAccount] = useState<string | null>(null);
  const userName = user?.user_metadata?.full_name ?? 'Foydalanuvchi';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: 'var(--theme-primary-light)' }}>
            <ArrowRightLeft className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hisob almashtirish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              {activeAccount ? `Hozir: ${activeAccount} nomidan` : 'Asosiy hisobingiz faol'}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {activeAccount && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2 text-amber-800 text-sm">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">Siz hozir boshqa hisob nomidan harakat qilyapsiz</span>
            </div>
            <Button variant="outline" className="mt-2" onClick={() => setActiveAccount(null)}>
              <ArrowRightLeft className="h-4 w-4" /> Asosiy hisobga qaytish
            </Button>
          </div>
        )}

        <div className="space-y-2">
          {/* Primary account */}
          <button
            onClick={() => setActiveAccount(null)}
            className={cn('w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
              !activeAccount ? 'ring-2 ring-blue-400 border-blue-200' : 'border-gray-200 hover:border-blue-200'
            )}
            style={{ background: !activeAccount ? 'var(--theme-primary-light)' : 'var(--theme-surface)' }}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">{userName[0]}</div>
            <div className="flex-1">
              <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{userName}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Asosiy hisob</div>
            </div>
            {!activeAccount && <Badge variant="success" size="sm"><CheckCircle2 className="h-3 w-3" /> Faol</Badge>}
          </button>

          {/* Managed accounts */}
          {relationships.filter(r => r.status === 'active').map(rel => {
            const cfg = RELATIONSHIP_CONFIG[rel.type];
            return (
              <button
                key={rel.id}
                onClick={() => setActiveAccount(rel.targetName)}
                className={cn('w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                  activeAccount === rel.targetName ? 'ring-2 ring-blue-400 border-blue-200' : 'border-gray-200 hover:border-blue-200'
                )}
                style={{ background: activeAccount === rel.targetName ? 'var(--theme-primary-light)' : 'var(--theme-surface)' }}
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">{rel.targetAvatar}</div>
                <div className="flex-1">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{rel.targetName}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cfg?.label}</div>
                </div>
                {activeAccount === rel.targetName && <Badge variant="success" size="sm"><CheckCircle2 className="h-3 w-3" /> Faol</Badge>}
              </button>
            );
          })}
        </div>

        {/* Switch History */}
        <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--theme-border)' }}>
          <h3 className="text-xs font-semibold uppercase mb-2 flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
            <History className="h-3 w-3" /> So'ngi almashtirishlar
          </h3>
          {SWITCH_HISTORY.map((s, i) => (
            <div key={i} className="flex items-center gap-2 py-1 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              <Clock className="h-3 w-3" />
              <span>{s.from} → {s.to}</span>
              <span className="ml-auto" style={{ color: 'var(--theme-text-muted)' }}>{s.time}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Delegation Panel ── */
function DelegationPanel({ delegations }: { delegations: DelegationRequest[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-50">
            <KeyRound className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Vakolatlar</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Sizga kelgan ruxsat so'rovlari</p>
          </div>
          {delegations.filter(d => d.status === 'pending').length > 0 && (
            <Badge variant="warning" size="sm" className="ml-auto">
              {delegations.filter(d => d.status === 'pending').length} yangi
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {delegations.length === 0 ? (
          <div className="text-center py-6">
            <Shield className="h-8 w-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>Hozircha so'rovlar yo'q</p>
          </div>
        ) : (
          <div className="space-y-3">
            {delegations.map(d => (
              <div key={d.id} className="p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="h-4 w-4 text-amber-500" />
                  <span className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{d.requesterName}</span>
                  <Badge variant={d.status === 'pending' ? 'warning' : d.status === 'accepted' ? 'success' : 'error'} size="sm">
                    {d.status === 'pending' ? 'Kutilmoqda' : d.status === 'accepted' ? 'Qabul qilingan' : 'Rad etilgan'}
                  </Badge>
                </div>
                <p className="text-xs mb-2" style={{ color: 'var(--theme-text-secondary)' }}>Sabab: {d.purpose}</p>
                <div className="flex flex-wrap gap-1 mb-2">
                  {d.permissions.map(p => (
                    <Badge key={p} variant="info" size="sm">{PERMISSION_LABELS[p] ?? p}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  <Clock className="h-3 w-3" /> Muddat: {d.duration}
                </div>
                {d.status === 'pending' && (
                  <div className="flex gap-2 mt-3">
                    <Button variant="default" className="flex-1"><CheckCircle2 className="h-4 w-4" /> Qabul qilish</Button>
                    <Button variant="outline" className="flex-1"><X className="h-4 w-4" /> Rad etish</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Business Account Management ── */
function BusinessAccountSection() {
  const roles = [
    { name: 'Aziz Karimov', role: 'Egasi', email: 'a.karimov@company.uz', badge: 'success' as const },
    { name: 'Nilufar Rashidova', role: 'Admin', email: 'n.rashidova@company.uz', badge: 'info' as const },
    { name: 'Bobir Umarov', role: 'Menejer', email: 'b.umarov@company.uz', badge: 'warning' as const },
    { name: 'Gulnora Tosheva', role: "A'zo", email: 'g.tosheva@company.uz', badge: 'info' as const },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50">
            <Building2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Biznes hisobi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Tashkilot a'zolari va rollari</p>
          </div>
          <Button variant="outline" className="ml-auto"><UserPlus className="h-4 w-4" /> Qo'shish</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {roles.map((r, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border" style={{ borderColor: 'var(--theme-border)' }}>
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm font-bold text-emerald-700">{r.name[0]}</div>
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{r.name}</div>
                <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{r.email}</div>
              </div>
              <Badge variant={r.badge} size="sm">{r.role}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Legacy Planning ── */
function LegacyPlanningSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100">
            <Scroll className="h-5 w-5 text-gray-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Meros rejalashtirish</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hisobingiz kelajagi haqida</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}>
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>📋 Meros aloqasi</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>Ishonchli kishi hisobingizga kirish huquqini oladi</p>
            <Button variant="outline"><UserPlus className="h-4 w-4" /> Aloqa qo'shish</Button>
          </div>
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}>
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>🕊️ Xotira hisobi</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>Hisobingiz xotira sahifasiga aylantirilsin</p>
            <Button variant="outline"><Settings className="h-4 w-4" /> Sozlash</Button>
          </div>
          <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface-2)' }}>
            <h3 className="font-medium text-sm mb-1" style={{ color: 'var(--theme-text)' }}>📂 Ma'lumotlar taqdiri</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--theme-text-secondary)' }}>Qaysi ma'lumotlarni saqlash, o'chirish yoki eksport qilish</p>
            <Button variant="outline"><FileText className="h-4 w-4" /> Belgilash</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Permissions Matrix ── */
function PermissionsMatrix() {
  const actions = [
    { key: 'view_profile', label: "Profilni ko'rish" },
    { key: 'edit_profile', label: 'Profilni tahrirlash' },
    { key: 'view_medical', label: "Tibbiy ma'lumot" },
    { key: 'view_finances', label: "Moliyaviy ma'lumot" },
    { key: 'make_purchases', label: 'Xaridlar' },
    { key: 'education', label: "Ta'lim qarorlari" },
    { key: 'employment', label: 'Ish harakatlari' },
  ];

  const types = [
    { key: 'parent_young', label: 'Ota-ona (<13)', checks: [true, true, true, true, true, true, false] },
    { key: 'parent_teen', label: 'Ota-ona (13+)', checks: [true, false, false, false, false, false, false] },
    { key: 'guardian', label: 'Vasiy', checks: [true, true, true, true, false, true, true] },
    { key: 'caregiver', label: 'Parvarishchi', checks: [true, false, false, false, false, false, false] },
    { key: 'business', label: 'Biznes', checks: [true, true, false, true, true, false, true] },
    { key: 'legacy', label: 'Meros', checks: [true, false, false, false, false, false, false] },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-50">
            <Lock className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ruxsat matritsasi</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Har bir munosabat turi uchun ruxsatlar</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="text-left p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>Amal</th>
                {types.map(t => (
                  <th key={t.key} className="text-center p-2 font-semibold" style={{ color: 'var(--theme-text)' }}>{t.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.map((a, ai) => (
                <tr key={a.key} className="border-t" style={{ borderColor: 'var(--theme-border-light)' }}>
                  <td className="p-2" style={{ color: 'var(--theme-text-secondary)' }}>{a.label}</td>
                  {types.map(t => (
                    <td key={t.key} className="text-center p-2">
                      {t.checks[ai] ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-4 w-4 text-red-300 mx-auto" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Main Page ── */
export function MultiAccountPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Users className="h-7 w-7 text-blue-500" />
          Ko'p hisobli boshqaruv
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          Bir joydan bir nechta hisoblarni boshqaring — oila, vasiylik, biznes
        </p>
      </div>

      {/* Relationship Types Guide */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Object.entries(RELATIONSHIP_CONFIG).map(([key, cfg]) => (
          <div key={key} className="p-4 rounded-xl border flex items-start gap-3" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{cfg.emoji}</span>
            <div>
              <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{cfg.label}</div>
              <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{cfg.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Account Switcher */}
      <AccountSwitcher relationships={MOCK_RELATIONSHIPS} />

      {/* Delegation Requests */}
      <DelegationPanel delegations={MOCK_DELEGATIONS} />

      {/* Add New Relationship */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50">
              <UserPlus className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Yangi munosabat qo'shish</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Boshqa hisobni boshqarishni boshlang</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { type: 'Farzand hisobi', desc: "Bolangiz uchun hisob yarating", icon: '👶', action: 'Yaratish' },
              { type: 'Vasiy sifatida', desc: "Rasmiy vasiylik asosida bog'lash", icon: '🛡️', action: "Bog'lash" },
              { type: 'Parvarishchi', desc: "Ruxsat berish so'rovini yuborish", icon: '💊', action: "So'rov yuborish" },
              { type: 'Biznes hisobi', desc: "Tashkilot hisobi yaratish", icon: '🏢', action: 'Yaratish' },
            ].map((item, i) => (
              <button key={i} className="p-4 rounded-xl border text-left hover:shadow-md transition-shadow" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{item.icon}</span>
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{item.type}</div>
                </div>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{item.desc}</p>
                <div className="mt-3 text-xs font-medium" style={{ color: 'var(--theme-primary)' }}>{item.action} →</div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Business Account */}
      <BusinessAccountSection />

      {/* Permissions Matrix */}
      <PermissionsMatrix />

      {/* Legacy Planning */}
      <LegacyPlanningSection />

      {/* Audit Log */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <Eye className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Audit jurnali</h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Hisobingizga kim, qachon kirganini ko'ring</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { action: "Profil ko'rildi", by: 'Zulfiya (Parvarishchi)', time: 'Bugun, 14:30', type: 'view' },
              { action: "Tibbiy ma'lumot ko'rildi", by: 'Zulfiya (Parvarishchi)', time: 'Bugun, 14:25', type: 'view' },
              { action: "Kursga ro'yxatdan o'tkazildi", by: 'Siz → Bobur', time: 'Kecha, 10:15', type: 'edit' },
              { action: 'Hisob almashtirildi', by: 'Siz → Bobur', time: 'Kecha, 10:10', type: 'switch' },
              { action: 'Ruxsat berildi', by: 'Siz → Dr. Karimova', time: '3 kun oldin', type: 'grant' },
            ].map((log, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg text-xs" style={{ background: 'var(--theme-surface-2)' }}>
                {log.type === 'view' ? <Eye className="h-3.5 w-3.5 text-blue-400" /> :
                 log.type === 'edit' ? <FileText className="h-3.5 w-3.5 text-green-500" /> :
                 log.type === 'switch' ? <ArrowRightLeft className="h-3.5 w-3.5 text-purple-500" /> :
                 <Unlock className="h-3.5 w-3.5 text-amber-500" />}
                <span className="flex-1" style={{ color: 'var(--theme-text)' }}>{log.action}</span>
                <span style={{ color: 'var(--theme-text-secondary)' }}>{log.by}</span>
                <span style={{ color: 'var(--theme-text-muted)' }}>{log.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
