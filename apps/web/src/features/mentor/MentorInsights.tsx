/**
 * MentorInsights — AI-powered personalized insights and recommendations
 */
import { ArrowLeft, Sparkles, TrendingUp, TrendingDown, Minus, Award, BarChart3 } from 'lucide-react';

interface MentorInsightsProps {
  onBack: () => void;
}

type TrendDir = 'up' | 'down' | 'stable';

interface InsightCard {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  emoji: string;
}

interface WellnessTrend {
  area: string;
  current: number;
  previous: number;
  trend: TrendDir;
  emoji: string;
}

const WELLNESS_TRENDS: WellnessTrend[] = [
  { area: 'Kayfiyat', current: 3.8, previous: 3.2, trend: 'up', emoji: '😊' },
  { area: 'Energiya', current: 3.5, previous: 3.7, trend: 'down', emoji: '⚡' },
  { area: 'Uyqu', current: 3.2, previous: 3.2, trend: 'stable', emoji: '🌙' },
  { area: 'Muloqot', current: 4.0, previous: 3.1, trend: 'up', emoji: '🤝' },
  { area: "Jismoniy holat", current: 3.8, previous: 3.0, trend: 'up', emoji: '💪' },
];

const AI_INSIGHTS: InsightCard[] = [
  {
    id: '1', title: "Muloqatingiz yaxshilanmoqda!", priority: 'high', emoji: '🎉',
    description: "So'nggi haftada ijtimoiy faolligingiz 29% ga oshdi. Sport klubi va oila uchrashuvalari ijobiy ta'sir ko'rsatmoqda. Shu tempda davom eting!",
    category: "G'alaba",
  },
  {
    id: '2', title: 'Energiya darajangizga e\'tibor bering', priority: 'medium', emoji: '⚡',
    description: "Energiya darajangiz biroz pasaygan. Uyqu sifati va ovqatlanish tartibingizni tekshiring. Har kuni 7-8 soat uxlash va suv ichish tavsiya etiladi.",
    category: 'Maslahat',
  },
  {
    id: '3', title: "Yangi maqsad tavsiyasi", priority: 'low', emoji: '🎯',
    description: "Siz jismoniy mashqlarni muvaffaqiyatli davom ettiryapsiz. Endi meditatsiya yoki nafas olish mashqlarini ham qo'shishni sinab ko'ring.",
    category: 'Tavsiya',
  },
];

const ACHIEVEMENTS = [
  { emoji: '🔥', title: '7 kunlik streak', description: 'Ketma-ket 7 kun tekshiruv' },
  { emoji: '🏆', title: 'Birinchi maqsad', description: "Kompyuter kursi yakunlandi" },
  { emoji: '📝', title: 'Jurnal ustasi', description: "10+ jurnal yozuvi" },
  { emoji: '💪', title: "Sport boshlovchi", description: "Sport klubiga yozildi" },
];

export function MentorInsights({ onBack }: MentorInsightsProps) {
  return (
    <div className="mentor-insights">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="mentor-section-title">AI tahlil va tavsiyalar</h1>
          <p className="mentor-section-subtitle">Shaxsiy o'sish tahlili</p>
        </div>
      </div>

      {/* Wellness Trends */}
      <section className="mentor-insights__trends">
        <h2 className="mentor-insights__section-title">
          <BarChart3 className="h-5 w-5" /> Haftalik tendentsiya
        </h2>
        <div className="mentor-trends-grid">
          {WELLNESS_TRENDS.map((trend) => {
            const TrendIcon = trend.trend === 'up' ? TrendingUp : trend.trend === 'down' ? TrendingDown : Minus;
            const trendColor = trend.trend === 'up' ? '#16a34a' : trend.trend === 'down' ? '#ef4444' : '#6b7280';
            return (
              <div key={trend.area} className="mentor-trend-card">
                <span className="mentor-trend-card__emoji">{trend.emoji}</span>
                <span className="mentor-trend-card__area">{trend.area}</span>
                <div className="mentor-trend-card__values">
                  <span className="mentor-trend-card__current">{trend.current.toFixed(1)}</span>
                  <TrendIcon className="h-4 w-4" style={{ color: trendColor }} />
                </div>
                <div className="mentor-trend-card__bar">
                  <div className="mentor-trend-card__bar-fill" style={{ width: `${trend.current * 20}%`, backgroundColor: trendColor }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Insights */}
      <section className="mentor-insights__cards">
        <h2 className="mentor-insights__section-title">
          <Sparkles className="h-5 w-5" /> AI tavsiyalar
        </h2>
        <div className="mentor-insights-list">
          {AI_INSIGHTS.map((insight) => (
            <div key={insight.id} className={`mentor-insight-card mentor-insight-card--${insight.priority}`}>
              <div className="mentor-insight-card__header">
                <span className="mentor-insight-card__emoji">{insight.emoji}</span>
                <div>
                  <h3 className="mentor-insight-card__title">{insight.title}</h3>
                  <span className="mentor-insight-card__badge">{insight.category}</span>
                </div>
              </div>
              <p className="mentor-insight-card__desc">{insight.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements */}
      <section className="mentor-insights__achievements">
        <h2 className="mentor-insights__section-title">
          <Award className="h-5 w-5" /> Yutuqlarim
        </h2>
        <div className="mentor-achievements-grid">
          {ACHIEVEMENTS.map((ach) => (
            <div key={ach.title} className="mentor-achievement">
              <span className="mentor-achievement__emoji">{ach.emoji}</span>
              <span className="mentor-achievement__title">{ach.title}</span>
              <span className="mentor-achievement__desc">{ach.description}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
