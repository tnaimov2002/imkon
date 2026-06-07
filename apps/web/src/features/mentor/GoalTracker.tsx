/**
 * GoalTracker — Set and track personal goals with milestones
 */
import { useState, useCallback } from 'react';
import { ArrowLeft, Plus, Target, Check, X, ChevronDown, ChevronUp, Flame, Star, Trophy } from 'lucide-react';

interface GoalTrackerProps {
  onBack: () => void;
}

type GoalStatus = 'active' | 'completed' | 'paused';
type GoalCategory = 'health' | 'education' | 'career' | 'social' | 'personal';

interface GoalStep {
  id: string;
  title: string;
  completed: boolean;
}

interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  status: GoalStatus;
  progress: number;
  deadline: string;
  steps: GoalStep[];
  createdAt: string;
}

const CATEGORY_CONFIG: Record<GoalCategory, { label: string; color: string; emoji: string }> = {
  health: { label: "Sog'liq", color: '#16a34a', emoji: '💚' },
  education: { label: "Ta'lim", color: '#3b82f6', emoji: '📚' },
  career: { label: 'Karyera', color: '#8b5cf6', emoji: '💼' },
  social: { label: 'Ijtimoiy', color: '#d97706', emoji: '🤝' },
  personal: { label: 'Shaxsiy', color: '#ec4899', emoji: '🌟' },
};

const DEMO_GOALS: Goal[] = [
  {
    id: '1', title: 'Har kuni 30 daqiqa mashq qilish', category: 'health', status: 'active',
    progress: 60, deadline: '2026-06-01',
    steps: [
      { id: 's1', title: 'Mashq rejasini tuzish', completed: true },
      { id: 's2', title: 'Birinchi hafta — 15 daqiqa', completed: true },
      { id: 's3', title: 'Ikkinchi hafta — 20 daqiqa', completed: true },
      { id: 's4', title: 'Uchinchi hafta — 25 daqiqa', completed: false },
      { id: 's5', title: 'To\'rtinchi hafta — 30 daqiqa', completed: false },
    ],
    createdAt: '2026-03-15',
  },
  {
    id: '2', title: 'Ingliz tilini B1 gacha o\'rganish', category: 'education', status: 'active',
    progress: 40, deadline: '2026-09-01',
    steps: [
      { id: 's1', title: 'A1 darajasini yakunlash', completed: true },
      { id: 's2', title: 'A2 darajasini yakunlash', completed: true },
      { id: 's3', title: 'B1 kursga yozilish', completed: false },
      { id: 's4', title: 'B1 imtihonidan o\'tish', completed: false },
    ],
    createdAt: '2026-01-10',
  },
  {
    id: '3', title: 'Haftalik oilaviy tushlik an\'anasi', category: 'social', status: 'active',
    progress: 75, deadline: '2026-12-31',
    steps: [
      { id: 's1', title: 'Dastlabki 4 hafta', completed: true },
      { id: 's2', title: '8 hafta ketma-ket', completed: true },
      { id: 's3', title: '12 hafta ketma-ket', completed: true },
      { id: 's4', title: '6 oy ketma-ket', completed: false },
    ],
    createdAt: '2026-02-01',
  },
  {
    id: '4', title: 'Kompyuter savodxonligi kursi', category: 'career', status: 'completed',
    progress: 100, deadline: '2026-03-30',
    steps: [
      { id: 's1', title: 'Kursga yozilish', completed: true },
      { id: 's2', title: 'Asosiy qismni yakunlash', completed: true },
      { id: 's3', title: 'Sertifikat olish', completed: true },
    ],
    createdAt: '2026-01-01',
  },
];

export function GoalTracker({ onBack }: GoalTrackerProps) {
  const [goals, setGoals] = useState<Goal[]>(DEMO_GOALS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<GoalCategory>('personal');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const toggleStep = useCallback((goalId: string, stepId: string) => {
    setGoals((prev) => prev.map((g) => {
      if (g.id !== goalId) return g;
      const steps = g.steps.map((s) => s.id === stepId ? { ...s, completed: !s.completed } : s);
      const completed = steps.filter((s) => s.completed).length;
      const progress = Math.round((completed / steps.length) * 100);
      return { ...g, steps, progress, ...(progress === 100 ? { status: 'completed' as GoalStatus } : {}) };
    }));
  }, []);

  const addGoal = useCallback(() => {
    if (!newTitle.trim()) return;
    const goal: Goal = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      category: newCategory,
      status: 'active',
      progress: 0,
      deadline: '',
      steps: [],
      createdAt: new Date().toISOString().split('T')[0] ?? '',
    };
    setGoals((prev) => [goal, ...prev]);
    setNewTitle('');
    setShowAdd(false);
  }, [newTitle, newCategory]);

  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');
  const displayGoals = filter === 'active' ? activeGoals : filter === 'completed' ? completedGoals : goals;

  return (
    <div className="mentor-goals">
      {/* Header */}
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="mentor-section-title">Maqsadlarim</h1>
          <p className="mentor-section-subtitle">{activeGoals.length} faol, {completedGoals.length} bajarilgan</p>
        </div>
        <button className="mentor-btn mentor-btn--primary" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" /> Yangi maqsad
        </button>
      </div>

      {/* Stats Bar */}
      <div className="mentor-goals__stats">
        <div className="mentor-goals__stat">
          <Trophy className="h-5 w-5" style={{ color: '#f59e0b' }} />
          <span>{completedGoals.length} yakunlangan</span>
        </div>
        <div className="mentor-goals__stat">
          <Flame className="h-5 w-5" style={{ color: '#ef4444' }} />
          <span>7 kunlik streak</span>
        </div>
        <div className="mentor-goals__stat">
          <Star className="h-5 w-5" style={{ color: '#8b5cf6' }} />
          <span>{Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)}% o'rtacha</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mentor-filter-tabs">
        {(['all', 'active', 'completed'] as const).map((f) => (
          <button
            key={f}
            className={`mentor-filter-tab ${filter === f ? 'mentor-filter-tab--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'Barchasi' : f === 'active' ? 'Faol' : 'Bajarilgan'}
          </button>
        ))}
      </div>

      {/* Goals List */}
      <div className="mentor-goals__list">
        {displayGoals.map((goal) => {
          const config = CATEGORY_CONFIG[goal.category];
          const isExpanded = expandedId === goal.id;
          return (
            <div key={goal.id} className={`mentor-goal-card ${goal.status === 'completed' ? 'mentor-goal-card--done' : ''}`}>
              <div className="mentor-goal-card__header" onClick={() => setExpandedId(isExpanded ? null : goal.id)}>
                <span className="mentor-goal-card__emoji">{config.emoji}</span>
                <div className="mentor-goal-card__info">
                  <h3 className="mentor-goal-card__title">{goal.title}</h3>
                  <span className="mentor-goal-card__category" style={{ color: config.color }}>{config.label}</span>
                </div>
                <div className="mentor-goal-card__progress-ring">
                  <svg viewBox="0 0 36 36" className="mentor-mini-ring">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke={config.color} strokeWidth="3"
                      strokeDasharray={`${goal.progress * 0.975} 97.5`} strokeLinecap="round" transform="rotate(-90 18 18)" />
                  </svg>
                  <span className="mentor-mini-ring__text">{goal.progress}%</span>
                </div>
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>

              {/* Progress bar */}
              <div className="mentor-goal-card__bar">
                <div className="mentor-goal-card__bar-fill" style={{ width: `${goal.progress}%`, backgroundColor: config.color }} />
              </div>

              {/* Expanded Steps */}
              {isExpanded && goal.steps.length > 0 && (
                <div className="mentor-goal-card__steps">
                  {goal.steps.map((step) => (
                    <div key={step.id} className={`mentor-step ${step.completed ? 'mentor-step--done' : ''}`}>
                      <button
                        className="mentor-step__check"
                        onClick={() => toggleStep(goal.id, step.id)}
                        style={step.completed ? { backgroundColor: config.color, borderColor: config.color } : { borderColor: config.color }}
                      >
                        {step.completed && <Check className="h-3 w-3" />}
                      </button>
                      <span className="mentor-step__title">{step.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {showAdd && (
        <div className="mentor-modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="mentor-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="mentor-modal__header">
              <h2>Yangi maqsad qo'shish</h2>
              <button onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mentor-modal__body">
              <div className="mentor-form-group">
                <label>Maqsad nomi</label>
                <input type="text" className="mentor-input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Masalan: Har kuni kitob o'qish" autoFocus />
              </div>
              <div className="mentor-form-group">
                <label>Kategoriya</label>
                <div className="mentor-category-selector">
                  {(Object.entries(CATEGORY_CONFIG) as [GoalCategory, typeof CATEGORY_CONFIG[GoalCategory]][]).map(([key, config]) => (
                    <button key={key}
                      className={`mentor-category-option ${newCategory === key ? 'mentor-category-option--active' : ''}`}
                      onClick={() => setNewCategory(key)}
                      style={newCategory === key ? { borderColor: config.color, color: config.color } : {}}
                    >
                      {config.emoji} {config.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mentor-modal__footer">
              <button className="mentor-btn mentor-btn--outline" onClick={() => setShowAdd(false)}>Bekor qilish</button>
              <button className="mentor-btn mentor-btn--primary" onClick={addGoal} disabled={!newTitle.trim()}>
                <Target className="h-4 w-4" /> Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
