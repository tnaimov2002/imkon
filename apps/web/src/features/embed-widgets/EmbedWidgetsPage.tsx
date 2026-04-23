import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Code2, Copy, Check, Eye, ExternalLink, Palette, Shield,
  BarChart3, Settings, Users, Accessibility, HeartPulse,
  Building2, Calendar, Globe2, MessageSquare, Briefcase,
  Activity, Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/utils';

/* ── Widget Types ── */
interface EmbedWidget {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  category: string;
  previewHtml: string;
}

const EMBED_WIDGETS: EmbedWidget[] = [
  {
    id: 'accessibility-check',
    name: 'Accessibility Check',
    description: 'Saytingizning imkoniyatlarini tekshiring',
    icon: Accessibility,
    color: 'purple',
    category: 'Asosiy',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #7c3aed;border-radius:12px;padding:16px;max-width:300px;background:#f5f3ff"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:20px">♿</span><strong style="color:#7c3aed">Accessibility Check</strong></div><p style="color:#6b7280;font-size:13px;margin:0">Saytingiz qanchalik qulay? Bepul tekshiring!</p><button style="margin-top:12px;width:100%;padding:8px;background:#7c3aed;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600">Tekshirish →</button></div>',
  },
  {
    id: 'telemedicine',
    name: 'Telemedicina',
    description: 'Shifokor bilan onlayn uchrashuv',
    icon: HeartPulse,
    color: 'red',
    category: 'Sog\'liq',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #ef4444;border-radius:12px;padding:16px;max-width:300px;background:#fef2f2"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:20px">🩺</span><strong style="color:#ef4444">Telemedicina</strong></div><p style="color:#6b7280;font-size:13px;margin:0">Imkoniyatli shifokor bilan onlayn uchrashuv</p><button style="margin-top:12px;width:100%;padding:8px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600">Yozilish →</button></div>',
  },
  {
    id: 'employer-badge',
    name: 'Employer Badge',
    description: 'Inklyuziv ish beruvchi belgisi',
    icon: Building2,
    color: 'emerald',
    category: 'Karera',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #10b981;border-radius:12px;padding:16px;max-width:280px;background:#ecfdf5;text-align:center"><span style="font-size:32px">🏅</span><div style="font-weight:700;color:#059669;margin-top:4px">Inklyuziv Ish Beruvchi</div><div style="font-size:12px;color:#6b7280;margin-top:2px">IMKON Verified 2026</div></div>',
  },
  {
    id: 'events',
    name: 'Tadbirlar',
    description: 'Kelgusi tadbirlar va webinarlar',
    icon: Calendar,
    color: 'amber',
    category: 'Jamiyat',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #f59e0b;border-radius:12px;padding:16px;max-width:300px;background:#fffbeb"><div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span style="font-size:20px">📅</span><strong style="color:#d97706">Yaqin Tadbirlar</strong></div><div style="font-size:13px;color:#374151;padding:6px 0;border-top:1px solid #fde68a">🏆 IMKON Summit — 15 okt</div><div style="font-size:13px;color:#374151;padding:6px 0;border-top:1px solid #fde68a">💻 Webinar — 5 may</div></div>',
  },
  {
    id: 'jobs',
    name: 'Ish e\'lonlari',
    description: 'Imkoniyatli ish o\'rinlari',
    icon: Briefcase,
    color: 'blue',
    category: 'Karera',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #3b82f6;border-radius:12px;padding:16px;max-width:300px;background:#eff6ff"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:20px">💼</span><strong style="color:#2563eb">Ish O\'rinlari</strong></div><p style="color:#6b7280;font-size:13px;margin:0">12 ta yangi ish — inklyuziv kompaniyalar</p><button style="margin-top:12px;width:100%;padding:8px;background:#3b82f6;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600">Ko\'rish →</button></div>',
  },
  {
    id: 'forum',
    name: 'Forum',
    description: 'Jamiyat munozaralari',
    icon: MessageSquare,
    color: 'teal',
    category: 'Jamiyat',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #14b8a6;border-radius:12px;padding:16px;max-width:300px;background:#f0fdfa"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:20px">💬</span><strong style="color:#0d9488">IMKON Forum</strong></div><p style="color:#6b7280;font-size:13px;margin:0 0 8px">245 ta faol muhokama</p><button style="width:100%;padding:8px;background:#14b8a6;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600">Qo\'shilish →</button></div>',
  },
  {
    id: 'rating',
    name: 'Reyting',
    description: 'Inklyuzivlik reytingi ko\'rsatgichi',
    icon: Activity,
    color: 'indigo',
    category: 'Asosiy',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #6366f1;border-radius:12px;padding:16px;max-width:280px;background:#eef2ff;text-align:center"><div style="font-size:40px;font-weight:800;color:#4f46e5">A+</div><div style="font-weight:600;color:#4f46e5;margin-top:2px">Inklyuzivlik Reytingi</div><div style="font-size:11px;color:#6b7280;margin-top:4px">IMKON tomonidan baholangan</div></div>',
  },
  {
    id: 'info',
    name: 'Ma\'lumot',
    description: 'Imkoniyatlar haqida umumiy ma\'lumot',
    icon: Globe2,
    color: 'sky',
    category: 'Asosiy',
    previewHtml: '<div style="font-family:Inter,sans-serif;border:2px solid #0ea5e9;border-radius:12px;padding:16px;max-width:300px;background:#f0f9ff"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:20px">ℹ️</span><strong style="color:#0284c7">IMKON Ma\'lumot</strong></div><p style="color:#6b7280;font-size:13px;margin:0">O\'zbekistonda 2.3M+ imkoniyati cheklangan shaxs — har biri muhim!</p></div>',
  },
];

function generateEmbedCode(widgetId: string, theme: string, size: string): string {
  return `<!-- IMKON Widget: ${widgetId} -->
<div id="imkon-widget-${widgetId}"></div>
<script src="https://cdn.imkon.uz/widget/v1/loader.js"
  data-widget="${widgetId}"
  data-theme="${theme}"
  data-size="${size}"
  data-lang="uz"
  async>
</script>`;
}

export function EmbedWidgetsPage() {
  const { t } = useTranslation();
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState('light');
  const [size, setSize] = useState('medium');

  const activeWidget = EMBED_WIDGETS.find(w => w.id === selectedWidget);
  const embedCode = selectedWidget ? generateEmbedCode(selectedWidget, theme, size) : '';

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--theme-text)' }}>
          <Code2 className="h-7 w-7 text-indigo-500" aria-hidden="true" />
          IMKON Widgetlar
        </h1>
        <p className="mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
          O'z saytingizga IMKON widgetlarini joylashtiring
        </p>
      </div>

      {/* Info Banner */}
      <div className="rounded-xl p-4 flex items-center gap-3" style={{ background: 'var(--theme-primary-light)', border: '1px solid var(--theme-border)' }}>
        <Sparkles className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
        <p className="text-sm" style={{ color: 'var(--theme-text)' }}>
          Widget tanlang → embed kodni nusxalang → saytingizga joylashtiring. Hammasi bepul!
        </p>
      </div>

      {/* Widget Gallery */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Widget tanlang</h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {EMBED_WIDGETS.map(widget => (
              <button
                key={widget.id}
                onClick={() => setSelectedWidget(widget.id)}
                className={cn(
                  'p-4 rounded-xl border text-left transition-all',
                  selectedWidget === widget.id ? 'ring-2 ring-blue-400' : 'hover:shadow-md',
                )}
                style={{
                  borderColor: selectedWidget === widget.id ? 'var(--theme-primary)' : 'var(--theme-border)',
                  background: selectedWidget === widget.id ? 'var(--theme-primary-light)' : 'var(--theme-surface)',
                }}
              >
                <widget.icon className="h-6 w-6 mb-2" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{widget.name}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{widget.description}</div>
                <Badge variant="info" size="sm" className="mt-2">{widget.category}</Badge>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Widget Configurator + Preview */}
      {activeWidget && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ko'rinish</h2>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-6 rounded-lg" style={{ background: theme === 'dark' ? '#1a1a1a' : '#f9fafb' }}>
                <div dangerouslySetInnerHTML={{ __html: activeWidget.previewHtml }} />
              </div>
            </CardContent>
          </Card>

          {/* Config + Code */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Sozlamalar</h2>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Select
                  label="Mavzu"
                  options={[
                    { value: 'light', label: '☀️ Yorug\'' },
                    { value: 'dark', label: '🌙 Qorong\'u' },
                    { value: 'auto', label: '💻 Avtomatik' },
                  ]}
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                />
                <Select
                  label="O'lcham"
                  options={[
                    { value: 'small', label: 'Kichik (280px)' },
                    { value: 'medium', label: 'O\'rta (320px)' },
                    { value: 'large', label: 'Katta (400px)' },
                    { value: 'responsive', label: 'Moslashuvchan (100%)' },
                  ]}
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                />

                {/* Code Block */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>HTML kodi</span>
                    <Button variant="outline" onClick={copyCode}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? 'Nusxalandi!' : 'Nusxalash'}
                    </Button>
                  </div>
                  <pre className="p-3 rounded-lg text-xs font-mono overflow-x-auto" style={{ background: '#1e1e1e', color: '#d4d4d4' }}>
                    {embedCode}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Partners + Analytics */}
      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Hamkor sifatida ro'yxatdan o'tish</h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm mb-4" style={{ color: 'var(--theme-text-secondary)' }}>
              IMKON hamkori sifatida qo'shimcha brending imkoniyatlari va maxsus widgetlarga ega bo'ling.
            </p>
            <Button variant="outline" className="w-full">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Ariza topshirish
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Analitika</h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Ko\'rishlar', value: '—', icon: '👁️' },
                { label: 'Kliklar', value: '—', icon: '👆' },
                { label: 'CTR', value: '—', icon: '📊' },
              ].map((stat, i) => (
                <div key={i} className="p-3 rounded-lg" style={{ background: 'var(--theme-surface-2)' }}>
                  <div className="text-lg mb-1">{stat.icon}</div>
                  <div className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>{stat.value}</div>
                  <div className="text-[10px]" style={{ color: 'var(--theme-text-muted)' }}>{stat.label}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-center mt-3" style={{ color: 'var(--theme-text-muted)' }}>
              Widget joylashtirilganda analitika ishlaydi
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
