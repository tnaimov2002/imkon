import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Search, X, Mic, Clock, ArrowRight, Star, TrendingUp,
  GraduationCap, Building2, HeartPulse, Calendar, Users,
  ShoppingBag, BookOpen, MapPin, FileText, Sparkles,
  Filter, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import './search.css';

/* ── Content Index ── */
interface SearchItem {
  id: string;
  type: string;
  title: string;
  description: string;
  path: string;
  tags: string[];
  icon: string;
}

const CONTENT_INDEX: SearchItem[] = [
  // Courses
  { id: 'c1', type: 'course', title: 'Frontend Development Basics', description: 'HTML, CSS, JavaScript asoslari', path: '/dashboard/education', tags: ['frontend', 'web', 'dasturlash'], icon: '📚' },
  { id: 'c2', type: 'course', title: 'Python Machine Learning', description: "Sun'iy intellekt va ML", path: '/dashboard/education', tags: ['python', 'ml', 'ai'], icon: '📚' },
  { id: 'c3', type: 'course', title: 'UX Design for Accessibility', description: "Barcha uchun dizayn", path: '/dashboard/education', tags: ['design', 'ux', 'accessibility'], icon: '📚' },
  { id: 'c4', type: 'course', title: 'Data Science Fundamentals', description: "Ma'lumotlar tahlili", path: '/dashboard/education', tags: ['data', 'science', 'analytics'], icon: '📚' },
  { id: 'c5', type: 'course', title: 'Mobile App Development', description: 'React Native dasturlash', path: '/dashboard/education', tags: ['mobile', 'react', 'app'], icon: '📚' },
  // Jobs
  { id: 'j1', type: 'job', title: 'Junior Frontend Developer — Toshkent', description: 'TechCorp, 5M-8M UZS', path: '/dashboard/employment', tags: ['frontend', 'developer', 'toshkent'], icon: '💼' },
  { id: 'j2', type: 'job', title: 'Remote React Developer', description: 'InnoSoft, 8M-12M UZS', path: '/dashboard/employment', tags: ['react', 'remote', 'developer'], icon: '💼' },
  { id: 'j3', type: 'job', title: 'Graphic Designer — Samarqand', description: 'CreativeHub, 4M-6M UZS', path: '/dashboard/employment', tags: ['design', 'graphic', 'samarqand'], icon: '💼' },
  { id: 'j4', type: 'job', title: 'Data Analyst — Remote', description: 'DataFlow Inc, 10M-15M UZS', path: '/dashboard/employment', tags: ['data', 'analyst', 'remote'], icon: '💼' },
  // Health
  { id: 'h1', type: 'health', title: 'VITEK tahlili', description: 'Tibbiy hujjatlarni AI bilan tahlil qiling', path: '/dashboard/health', tags: ['vitek', 'tahlil', 'tibbiy'], icon: '🏥' },
  { id: 'h2', type: 'health', title: "Sog'ayish yo'li", description: 'Shaxsiy reabilitatsiya rejasi', path: '/dashboard/recovery', tags: ["sog'ayish", 'reabilitatsiya', 'recovery'], icon: '🏥' },
  { id: 'h3', type: 'health', title: 'Ruhiy salomatlik', description: 'PHQ-9 testi va terapevt topish', path: '/dashboard/mental-health', tags: ['ruhiy', 'mental', 'terapevt'], icon: '🧠' },
  // Events
  { id: 'e1', type: 'event', title: 'IMKON Summit 2026', description: '15-17 oktabr, Toshkent', path: '/dashboard/events', tags: ['summit', 'konferensiya', 'toshkent'], icon: '📅' },
  { id: 'e2', type: 'event', title: 'Webinar: Huquqiy yordam', description: '5 may, onlayn', path: '/dashboard/events', tags: ['webinar', 'huquq', 'onlayn'], icon: '📅' },
  // Community
  { id: 'co1', type: 'community', title: 'Buddy System', description: "Tengdoshlar bilan bog'lanish", path: '/dashboard/buddy', tags: ['buddy', 'peer', 'hamkor'], icon: '🤝' },
  { id: 'co2', type: 'community', title: 'Speakers Bureau', description: "Ma'ruzachilar platformasi", path: '/dashboard/speakers-bureau', tags: ['speaker', 'maruza', 'nutq'], icon: '🎤' },
  { id: 'co3', type: 'community', title: 'Mintaqaviy bo\'limlar', description: '12 ta mintaqa bo\'ylab', path: '/dashboard/chapters', tags: ['mintaqa', 'region', 'chapter'], icon: '📍' },
  // Modules
  { id: 'm1', type: 'module', title: 'IMKON Academy', description: "Platformaning o'z kurslari", path: '/dashboard/academy', tags: ['academy', 'kurs', "ta'lim"], icon: '🎓' },
  { id: 'm2', type: 'module', title: 'Marketplace', description: "Maxsus jihozlar va mahsulotlar", path: '/dashboard/marketplace', tags: ['market', 'jihoz', 'mahsulot'], icon: '🛍️' },
  { id: 'm3', type: 'module', title: 'Xalqaro hamkorlik', description: '8 ta hamkor davlat', path: '/dashboard/international', tags: ['xalqaro', 'international', 'hamkorlik'], icon: '🌍' },
  { id: 'm4', type: 'module', title: 'Sport va jismoniy faoliyat', description: 'Paralimpiya yo\'llari', path: '/dashboard/sports', tags: ['sport', 'jismoniy', 'paralimpiya'], icon: '🏋️' },
  { id: 'm5', type: 'module', title: 'Mavzu sozlamalari', description: 'Qorong\'u rejim va boshqa mavzular', path: '/dashboard/theme-settings', tags: ['mavzu', 'tema', 'dark', 'qorong\'u'], icon: '🎨' },
  { id: 'm6', type: 'module', title: "Oila", description: "Oilaviy boshqaruv markazi", path: '/dashboard/oila', tags: ['oila', 'family', 'boshqaruv'], icon: '👨‍👩‍👧‍👦' },
  { id: 'm7', type: 'module', title: "Maxsus imkoniyatlar", description: "Platformani o'zingizga moslang", path: '/dashboard/accessibility', tags: ['accessibility', 'imkoniyat', 'sozlama'], icon: '♿' },
  // Settings/Features
  { id: 's1', type: 'feature', title: "Dark Mode", description: "Qorong'u mavzuni yoqish", path: '/dashboard/theme-settings', tags: ['dark', 'mode', 'qorong\'u', 'mavzu'], icon: '🌙' },
  { id: 's2', type: 'feature', title: 'Sertifikatsiyalar', description: 'IMKON sertifikatlari', path: '/dashboard/certifications', tags: ['sertifikat', 'certification', 'guvohnoma'], icon: '🏅' },
  { id: 's3', type: 'feature', title: 'Premium obuna', description: 'Premium imkoniyatlar', path: '/dashboard/premium', tags: ['premium', 'obuna', 'subscription'], icon: '👑' },
];

const TYPE_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  course: { label: 'Kurslar', color: 'bg-blue-100 text-blue-700', icon: GraduationCap },
  job: { label: 'Ish joylari', color: 'bg-emerald-100 text-emerald-700', icon: Building2 },
  health: { label: "Sog'liq", color: 'bg-red-100 text-red-700', icon: HeartPulse },
  event: { label: 'Tadbirlar', color: 'bg-amber-100 text-amber-700', icon: Calendar },
  community: { label: 'Jamiyat', color: 'bg-teal-100 text-teal-700', icon: Users },
  module: { label: 'Modullar', color: 'bg-purple-100 text-purple-700', icon: Sparkles },
  feature: { label: 'Imkoniyatlar', color: 'bg-gray-100 text-gray-700', icon: Star },
};

const SEARCH_HISTORY_KEY = 'imkon_search_history';

function loadHistory(): string[] {
  try { const r = localStorage.getItem(SEARCH_HISTORY_KEY); return r ? JSON.parse(r) : []; } catch { return []; }
}

function saveHistory(q: string) {
  try {
    const h = loadHistory().filter(x => x !== q);
    h.unshift(q);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(h.slice(0, 10)));
  } catch { /**/ }
}

export function SuperSearch({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [history] = useState<string[]>(loadHistory);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Auto-focus
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Close on backdrop click
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  }, [onClose]);

  // Search logic
  useEffect(() => {
    if (!query.trim()) { setResults([]); setSelectedIdx(-1); return; }

    const q = query.toLowerCase();
    let filtered = CONTENT_INDEX.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tags.some(tag => tag.toLowerCase().includes(q))
    );

    if (activeFilter) {
      filtered = filtered.filter(item => item.type === activeFilter);
    }

    setResults(filtered);
    setSelectedIdx(-1);
  }, [query, activeFilter]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && selectedIdx >= 0 && results[selectedIdx]) {
      saveHistory(query);
      onClose();
      window.location.href = results[selectedIdx].path;
    }
  };

  const typeGroups = results.reduce<Record<string, SearchItem[]>>((acc, item) => {
    (acc[item.type] ||= []).push(item);
    return acc;
  }, {});

  const trending = ['VITEK tahlili', 'Frontend kurslar', 'Remote ish', 'IMKON Summit'];

  return (
    <div
      ref={overlayRef}
      className="super-search-overlay"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label={t('search.title', 'Qidiruv')}
    >
      <div className="super-search-modal">
        {/* Search Input */}
        <div className="super-search-input-wrapper">
          <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('search.placeholder', 'Nimani qidirmoqchisiz? (Ctrl+K)')}
            className="super-search-input"
            aria-label={t('search.label', 'Qidiruv')}
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 hover:bg-gray-100 rounded" aria-label="Clear">
              <X className="h-4 w-4 text-gray-400" />
            </button>
          )}
          <button className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Voice search">
            <Mic className="h-4 w-4 text-gray-400" />
          </button>
          <kbd className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-mono bg-gray-100 text-gray-400 rounded border border-gray-200">ESC</kbd>
        </div>

        {/* Filter Chips */}
        {query && (
          <div className="super-search-filters">
            <button
              onClick={() => setActiveFilter(null)}
              className={cn('super-search-chip', !activeFilter && 'super-search-chip--active')}
            >
              Hammasi
            </button>
            {Object.entries(TYPE_CONFIG).map(([key, cfg]) => {
              const count = CONTENT_INDEX.filter(i => i.type === key && (
                i.title.toLowerCase().includes(query.toLowerCase()) ||
                i.description.toLowerCase().includes(query.toLowerCase()) ||
                i.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
              )).length;
              if (count === 0) return null;
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(activeFilter === key ? null : key)}
                  className={cn('super-search-chip', activeFilter === key && 'super-search-chip--active')}
                >
                  {cfg.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Results */}
        <div className="super-search-results">
          {!query ? (
            /* Empty state — history + trending */
            <div className="space-y-4 p-4">
              {history.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase mb-2 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {t('search.recent', 'So\'ngi qidiruvlar')}
                  </div>
                  {history.slice(0, 5).map((h, i) => (
                    <button
                      key={i}
                      onClick={() => setQuery(h)}
                      className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-50 flex items-center gap-2"
                      style={{ color: 'var(--theme-text)' }}
                    >
                      <Clock className="h-3 w-3 text-gray-300" /> {h}
                    </button>
                  ))}
                </div>
              )}
              <div>
                <div className="text-xs font-semibold text-gray-400 uppercase mb-2 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> {t('search.trending', 'Trendlar')}
                </div>
                {trending.map((tr, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(tr)}
                    className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-50 flex items-center gap-2"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    <TrendingUp className="h-3 w-3 text-blue-400" /> {tr}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Search className="h-10 w-10 text-gray-200 mx-auto mb-3" />
              <div className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                "{query}" bo'yicha natija topilmadi
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                Boshqa so'z bilan urinib ko'ring
              </div>
            </div>
          ) : (
            <div className="py-2">
              {Object.entries(typeGroups).map(([type, items]) => {
                const cfg = TYPE_CONFIG[type] ?? { label: type, color: 'bg-gray-100 text-gray-700', icon: FileText };
                return (
                  <div key={type} className="mb-3">
                    <div className="px-4 py-1 flex items-center gap-2">
                      <Badge size="sm" className={cfg.color}>{cfg.label}</Badge>
                      <span className="text-[10px] text-gray-400">{items.length} natija</span>
                    </div>
                    {items.map((item, i) => {
                      const globalIdx = results.indexOf(item);
                      return (
                        <Link
                          key={item.id}
                          to={item.path}
                          onClick={() => { saveHistory(query); onClose(); }}
                          className={cn(
                            'flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors',
                            globalIdx === selectedIdx && 'bg-blue-50'
                          )}
                        >
                          <span className="text-lg">{item.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate" style={{ color: 'var(--theme-text)' }}>{item.title}</div>
                            <div className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>{item.description}</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-gray-300 shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="super-search-footer">
          <div className="flex items-center gap-4 text-[10px] text-gray-400">
            <span>↑↓ navigatsiya</span>
            <span>↵ tanlash</span>
            <span>esc yopish</span>
          </div>
        </div>
      </div>
    </div>
  );
}
