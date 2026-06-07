import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Microscope, BookOpen, Users, Star, FileText, Globe, Award,
  Search, ChevronRight, TrendingUp, BarChart3, Brain, Sparkles,
  GraduationCap, Building2, Beaker, Database, Shield, Calendar,
  Download, Eye, CheckCircle2, Plus, Target, Lock, Lightbulb,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

/* ── Research Projects ── */
const PROJECTS = [
  { id: 'p1', title: "Markaziy Osiyoda raqamli qulaylik", status: 'active' as const, pi: 'Dr. Sarah Thompson', institutions: ['UCL', 'ToshDU'], funding: '$120,000', duration: '3 yil', participants: 450, desc: "Raqamli xizmatlar qulayligining uzok muddatli tadqiqoti", emoji: '💻' },
  { id: 'p2', title: "O'zbekistonda nogironlar bandligi", status: 'active' as const, pi: 'Prof. Aziz Karimov', institutions: ['ToshDU', "O'zR FA"], funding: '$85,000', duration: '2 yil', participants: 1200, desc: "Ish bilan bandlik tendentsiyalari va to'siqlarni tahlil qilish", emoji: '💼' },
  { id: 'p3', title: "COVID-19 da ruhiy salomatlik", status: 'completed' as const, pi: 'Dr. Nodira Xusanova', institutions: ['TTA', 'WHO'], funding: '$60,000', duration: '1.5 yil', participants: 800, desc: "Pandemiya va nogironlar ruhiy salomatligi", emoji: '🧠' },
  { id: 'p4', title: "An'anaviy tibbiyot va zamonaviy davolanish", status: 'recruiting' as const, pi: "Prof. Hamidulla No'monov", institutions: ['SamDU', 'ANU'], funding: '$95,000', duration: '2 yil', participants: 0, desc: "Etnografik tadqiqot va integratsiya imkoniyatlari", emoji: '🌿' },
  { id: 'p5', title: "Yordamchi texnologiyalar samaradorligi", status: 'active' as const, pi: 'Dr. Maria Chen', institutions: ['Syracuse', 'WIUT'], funding: '$150,000', duration: '3 yil', participants: 350, desc: "Qulay texnologiyalar foydalanuvchi tajribasi tadqiqoti", emoji: '🔬' },
  { id: 'p6', title: "Nogironlar tadbirkorligi", status: 'recruiting' as const, pi: 'Dr. Rustam Aliyev', institutions: ['WIUT', 'ILO'], funding: '$70,000', duration: '1.5 yil', participants: 0, desc: "Tadbirkorlik to'siqlari va muvaffaqiyat omillari", emoji: '🚀' },
];

/* ── Publications ── */
const PUBLICATIONS = [
  { id: 'pub1', title: "Digital Accessibility in Post-Soviet Central Asia", journal: 'Disability & Society', year: 2026, doi: '10.1080/xxx', authors: 'Thompson S., Karimov A., et al.', openAccess: true, citations: 12 },
  { id: 'pub2', title: "Mental Health Outcomes Among PWDs During COVID-19 in Uzbekistan", journal: 'Journal of Disability Policy Studies', year: 2025, doi: '10.1177/xxx', authors: "Xusanova N., No'monov H.", openAccess: true, citations: 28 },
  { id: 'pub3', title: "Employment Barriers and Enablers for PWDs in Uzbekistan", journal: 'International Journal of Disability', year: 2026, doi: '10.1108/xxx', authors: 'Karimov A., Aliyev R.', openAccess: false, citations: 5 },
  { id: 'pub4', title: "Traditional Healing Practices Among Disabled Artisans", journal: 'Central Asian Survey', year: 2025, doi: '10.1080/xxx', authors: "No'monov H., Thompson S.", openAccess: true, citations: 8 },
];

/* ── Participation Opportunities ── */
const OPPORTUNITIES = [
  { id: 'op1', project: "Raqamli qulaylik", type: 'survey', title: "Mobil ilova foydalanish so'rovnomasi", time: '20 daqiqa', compensation: '1 soat (Vaqt Banki)', spots: 50, filled: 32 },
  { id: 'op2', project: "Nogironlar bandligi", type: 'interview', title: "Ish tajribasi intervyusi", time: '45 daqiqa', compensation: '2 soat (Vaqt Banki)', spots: 30, filled: 18 },
  { id: 'op3', project: "An'anaviy tibbiyot", type: 'focus_group', title: "Fokus-guruh: davolanish tajribasi", time: '90 daqiqa', compensation: '50,000 so\'m', spots: 12, filled: 0 },
  { id: 'op4', project: "AT samaradorligi", type: 'usability', title: "Yangi ilova sinovchi", time: '60 daqiqa', compensation: 'IMKON Premium (1 oy)', spots: 20, filled: 14 },
];

/* ── Main Page ── */
export function ResearchLabPage() {
  const { t } = useTranslation();
  const [projectFilter, setProjectFilter] = useState('all');

  const filteredProjects = projectFilter === 'all' ? PROJECTS : PROJECTS.filter(p => p.status === projectFilter);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero */}
      <div className="rounded-2xl overflow-hidden p-6 md:p-8" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%)' }}>
        <div className="flex items-center gap-2 mb-2">
          <Microscope className="h-6 w-6 text-indigo-300" />
          <Badge variant="info" size="sm" className="bg-indigo-400/20 text-indigo-200 border-indigo-400/30">Tadqiqot</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IMKON Tadqiqot Laboratoriyasi</h1>
        <p className="text-indigo-200 max-w-2xl text-sm">
          Markaziy Osiyoda nogironlik tadqiqotlarining yetakchi platformasi. Akademik hamkorliklar,
          ilmiy nashrlar, va jamoatchilik ishtirokidagi tadqiqotlar.
        </p>
        <div className="flex gap-3 mt-4">
          <Button className="bg-indigo-500 hover:bg-indigo-600 text-white"><BookOpen className="h-4 w-4" /> Nashrlar</Button>
          <Button variant="outline" className="border-indigo-400/50 text-indigo-200 hover:bg-indigo-400/10"><Users className="h-4 w-4" /> Ishtirok etish</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { value: PROJECTS.length.toString(), label: "Tadqiqot loyihalari", icon: '🔬', color: '#4338ca' },
          { value: PUBLICATIONS.length.toString(), label: "Ilmiy nashrlar", icon: '📄', color: '#7c3aed' },
          { value: '12', label: "Hamkor universitetlar", icon: '🏛️', color: '#059669' },
          { value: '2,800+', label: "Tadqiqot ishtirokchilari", icon: '👥', color: '#d97706' },
        ].map((s, i) => (
          <div key={i} className="p-4 rounded-xl border text-center" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
            <span className="text-2xl">{s.icon}</span>
            <div className="font-bold text-xl mt-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
            <Beaker className="h-5 w-5 text-indigo-600" /> Tadqiqot loyihalari
          </h2>
          <div className="flex gap-1">
            {[{ key: 'all', label: 'Barchasi' }, { key: 'active', label: 'Faol' }, { key: 'recruiting', label: 'Ishtirok ochiq' }, { key: 'completed', label: 'Tugallangan' }].map(f => (
              <button key={f.key} onClick={() => setProjectFilter(f.key)} className={cn('px-3 py-1 rounded-full text-xs font-medium', projectFilter === f.key ? 'bg-indigo-600 text-white' : '')} style={projectFilter !== f.key ? { color: 'var(--theme-text-secondary)', background: 'var(--theme-surface-2)' } : undefined}>{f.label}</button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {filteredProjects.map(p => (
            <div key={p.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">{p.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>{p.title}</h3>
                    <Badge variant={p.status === 'active' ? 'success' : p.status === 'recruiting' ? 'info' : 'default'} size="sm">
                      {p.status === 'active' ? 'Faol' : p.status === 'recruiting' ? 'Ishtirok ochiq' : 'Tugallangan'}
                    </Badge>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{p.desc}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                    <span>👨‍🔬 {p.pi}</span>
                    <span>🏛️ {p.institutions.join(', ')}</span>
                    <span>💰 {p.funding}</span>
                    <span>⏱ {p.duration}</span>
                    {p.participants > 0 && <span>👥 {p.participants}</span>}
                  </div>
                </div>
                {p.status === 'recruiting' && <Button className="text-xs shrink-0"><Plus className="h-3.5 w-3.5" /> Ishtirok</Button>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Participation */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-emerald-50"><Users className="h-5 w-5 text-emerald-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ishtirok etish imkoniyatlari</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Tadqiqotlarga hissa qo'shing — mukofot oling</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {OPPORTUNITIES.map(op => (
              <div key={op.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-lg">
                  {op.type === 'survey' ? '📋' : op.type === 'interview' ? '🎤' : op.type === 'focus_group' ? '👥' : '🧪'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{op.title}</div>
                  <div className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{op.project} • {op.time} • {op.compensation}</div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden"><div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(op.filled / op.spots) * 100}%` }} /></div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{op.filled}/{op.spots} joy</div>
                </div>
                <Button variant="outline" className="text-xs shrink-0">Ariza</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Publications */}
      <Card>
        <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-purple-50"><FileText className="h-5 w-5 text-purple-600" /></div><div><h2 className="text-lg font-semibold" style={{ color: 'var(--theme-text)' }}>Ilmiy nashrlar</h2><p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Ekspert-tekshiruvdan o'tgan maqolalar</p></div></div></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {PUBLICATIONS.map(pub => (
              <div key={pub.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--theme-border)', background: 'var(--theme-surface)' }}>
                <div className="font-medium text-sm" style={{ color: 'var(--theme-text)' }}>{pub.title}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>{pub.authors}</div>
                <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                  <span>📰 {pub.journal}</span><span>📅 {pub.year}</span><span>📊 {pub.citations} iqtibos</span>
                  {pub.openAccess && <Badge variant="success" size="sm">🔓 Ochiq</Badge>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Ethics */}
      <Card><CardContent className="py-4"><div className="flex items-start gap-3"><Shield className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" /><div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}><p className="font-medium mb-1" style={{ color: 'var(--theme-text)' }}>Tadqiqot axloqi</p><p>Barcha tadqiqotlar IMKON Tadqiqot Axloq Kengashi tomonidan ko'rib chiqiladi. Jamoatchilik vakillari (nogironlar) ko'pchilikni tashkil etadi. Rozilik ko'p bosqichli, maxfiylik himoyalangan, va natijalar jamoatchilik manfaati uchun ishlatiladi.</p></div></div></CardContent></Card>
    </div>
  );
}
