/**
 * DevelopmentTracker — Track child's developmental milestones
 *
 * Categories: Speech, Motor, Social, Cognitive, Self-care
 * Progress visualization + individual recommendations
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, Plus, Check, X, TrendingUp, Clock, Star, ChevronDown, ChevronUp } from 'lucide-react';

interface DevelopmentTrackerProps {
  onBack: () => void;
}

type Category = 'speech' | 'motor' | 'social' | 'cognitive' | 'selfcare';

interface Milestone {
  id: string;
  category: Category;
  title: string;
  description: string;
  ageRange: string;
  completed: boolean;
  completedDate?: string;
  notes?: string;
}

const CATEGORY_CONFIG: Record<Category, { label: string; color: string; emoji: string }> = {
  speech: { label: 'Nutq', color: '#3b82f6', emoji: '🗣️' },
  motor: { label: 'Harakat', color: '#16a34a', emoji: '🏃' },
  social: { label: 'Ijtimoiy', color: '#8b5cf6', emoji: '🤝' },
  cognitive: { label: 'Kognitiv', color: '#d97706', emoji: '🧠' },
  selfcare: { label: "O'z-o'ziga xizmat", color: '#ef4444', emoji: '🪥' },
};

const DEMO_MILESTONES: Milestone[] = [
  { id: '1', category: 'speech', title: "Birinchi so'zlar", description: "Bola 1-2 so'z ayta oladi", ageRange: '12-18 oy', completed: true, completedDate: '2025-11-15' },
  { id: '2', category: 'speech', title: "Ikki so'zli jumlalar", description: "Ikki so'zdan iborat jumlalar tuzadi", ageRange: '18-24 oy', completed: true, completedDate: '2026-02-10' },
  { id: '3', category: 'speech', title: "Uchta so'zli jumlalar", description: "Uch va undan ko'p so'zli jumlalar", ageRange: '24-36 oy', completed: false },
  { id: '4', category: 'motor', title: "Mustaqil yurish", description: "Yordamsiz mustaqil yura oladi", ageRange: '12-18 oy', completed: true, completedDate: '2025-10-20' },
  { id: '5', category: 'motor', title: "Zinapoyadan chiqish", description: "Zinapoyadan tutinib chiqadi", ageRange: '18-24 oy', completed: true, completedDate: '2026-01-05' },
  { id: '6', category: 'motor', title: "Yugurish", description: "Muvozanatni saqlab yugura oladi", ageRange: '24-36 oy', completed: false },
  { id: '7', category: 'social', title: "Tabassumga javob", description: "Kattalar tabassumiga javob beradi", ageRange: '2-6 oy', completed: true, completedDate: '2025-03-15' },
  { id: '8', category: 'social', title: "Tengdoshlari bilan o'ynash", description: "Boshqa bolalar bilan birga o'ynaydi", ageRange: '24-36 oy', completed: false },
  { id: '9', category: 'cognitive', title: "Ranglani ajratish", description: "Asosiy 4 rangni ajrata oladi", ageRange: '24-36 oy', completed: false },
  { id: '10', category: 'selfcare', title: "Qoshiq bilan ovqatlanish", description: "Qoshiq bilan mustaqil ovqatlanadi", ageRange: '18-24 oy', completed: false },
];

export function DevelopmentTracker({ onBack }: DevelopmentTrackerProps) {
  const [milestones, setMilestones] = useState<Milestone[]>(DEMO_MILESTONES);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleComplete = useCallback((id: string) => {
    setMilestones((prev) => prev.map((m) =>
      m.id === id
        ? { ...m, completed: !m.completed, ...(m.completed ? {} : { completedDate: new Date().toISOString().split('T')[0] }) }
        : m
    ));
  }, []);

  const filtered = activeCategory ? milestones.filter((m) => m.category === activeCategory) : milestones;
  const totalCompleted = milestones.filter((m) => m.completed).length;
  const overallProgress = Math.round((totalCompleted / milestones.length) * 100);

  // Per-category stats
  const categoryStats = (Object.keys(CATEGORY_CONFIG) as Category[]).map((cat) => {
    const catMilestones = milestones.filter((m) => m.category === cat);
    const catCompleted = catMilestones.filter((m) => m.completed).length;
    return {
      category: cat,
      total: catMilestones.length,
      completed: catCompleted,
      percent: catMilestones.length > 0 ? Math.round((catCompleted / catMilestones.length) * 100) : 0,
    };
  });

  return (
    <div className="bolalar-tracker">
      {/* Header */}
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="bolalar-section-title">Rivojlanish kuzatuvi</h1>
          <p className="bolalar-section-subtitle">{totalCompleted}/{milestones.length} bosqich bajarildi</p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bolalar-progress-overview">
        <div className="bolalar-progress-ring">
          <svg viewBox="0 0 120 120" className="bolalar-progress-ring__svg">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="52" fill="none"
              stroke="url(#progressGradient)" strokeWidth="8"
              strokeDasharray={`${overallProgress * 3.27} 327`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14b8a6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <div className="bolalar-progress-ring__text">
            <span className="bolalar-progress-ring__percent">{overallProgress}%</span>
            <span className="bolalar-progress-ring__label">Umumiy</span>
          </div>
        </div>

        <div className="bolalar-category-bars">
          {categoryStats.map(({ category: cat, completed, total, percent }) => {
            const config = CATEGORY_CONFIG[cat];
            return (
              <button
                key={cat}
                className={`bolalar-category-bar ${activeCategory === cat ? 'bolalar-category-bar--active' : ''}`}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              >
                <div className="bolalar-category-bar__header">
                  <span>{config.emoji} {config.label}</span>
                  <span className="bolalar-category-bar__count">{completed}/{total}</span>
                </div>
                <div className="bolalar-category-bar__track">
                  <div
                    className="bolalar-category-bar__fill"
                    style={{ width: `${percent}%`, backgroundColor: config.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Milestones List */}
      <div className="bolalar-milestones">
        {filtered.map((milestone) => {
          const config = CATEGORY_CONFIG[milestone.category];
          const isExpanded = expandedId === milestone.id;
          return (
            <div
              key={milestone.id}
              className={`bolalar-milestone ${milestone.completed ? 'bolalar-milestone--done' : ''}`}
            >
              <button
                className="bolalar-milestone__check"
                onClick={() => toggleComplete(milestone.id)}
                style={{ borderColor: config.color, ...(milestone.completed ? { backgroundColor: config.color } : {}) }}
                aria-label={milestone.completed ? 'Bekor qilish' : 'Bajarildi'}
              >
                {milestone.completed && <Check className="h-3.5 w-3.5" />}
              </button>
              <div className="bolalar-milestone__content" onClick={() => setExpandedId(isExpanded ? null : milestone.id)}>
                <div className="bolalar-milestone__header">
                  <h3 className="bolalar-milestone__title">{milestone.title}</h3>
                  <span className="bolalar-milestone__age">
                    <Clock className="h-3.5 w-3.5" />
                    {milestone.ageRange}
                  </span>
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
                <span className="bolalar-milestone__category" style={{ color: config.color }}>
                  {config.emoji} {config.label}
                </span>
                {isExpanded && (
                  <div className="bolalar-milestone__details">
                    <p>{milestone.description}</p>
                    {milestone.completedDate && (
                      <p className="bolalar-milestone__date">✅ Bajarilgan: {milestone.completedDate}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
