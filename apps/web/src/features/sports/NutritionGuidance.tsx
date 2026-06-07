/**
 * NutritionGuidance — general nutrition guidance for active people.
 *
 * This is honest static educational content (there is no nutrition DB table),
 * fully i18n-driven, with a clear disclaimer pointing to medical specialists.
 * Meal-plan examples and disability-specific tips are illustrative guidance,
 * not personalized prescriptions.
 */
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Calculator, AlertTriangle } from 'lucide-react';

interface Props {
  onBack: () => void;
}

const CARD_KEYS = [
  { key: 'basics', emoji: '🥗' },
  { key: 'protein', emoji: '🍖' },
  { key: 'carbs', emoji: '🍚' },
  { key: 'fats', emoji: '🥑' },
  { key: 'hydration', emoji: '💧' },
  { key: 'pre', emoji: '🍌' },
  { key: 'post', emoji: '🥛' },
  { key: 'vitamins', emoji: '🫐' },
] as const;

interface MealItem {
  time: string;
  mealKey: string;
  itemsKey: string;
}

const STRENGTH_PLAN: MealItem[] = [
  { time: '07:00', mealKey: 'breakfast', itemsKey: 'breakfast' },
  { time: '10:00', mealKey: 'snack', itemsKey: 'snack1' },
  { time: '13:00', mealKey: 'lunch', itemsKey: 'lunch' },
  { time: '16:00', mealKey: 'pre_workout', itemsKey: 'pre' },
  { time: '18:30', mealKey: 'post_workout', itemsKey: 'post' },
  { time: '21:00', mealKey: 'dinner', itemsKey: 'dinner' },
];

const WELLNESS_PLAN: MealItem[] = [
  { time: '07:30', mealKey: 'breakfast', itemsKey: 'breakfast' },
  { time: '10:00', mealKey: 'snack', itemsKey: 'snack1' },
  { time: '13:00', mealKey: 'lunch', itemsKey: 'lunch' },
  { time: '16:00', mealKey: 'snack', itemsKey: 'snack2' },
  { time: '19:00', mealKey: 'dinner', itemsKey: 'dinner' },
];

const DISABILITY_KEYS = [
  { key: 'sci', emoji: '🦽' },
  { key: 'cp', emoji: '🧠' },
  { key: 'amp', emoji: '🦿' },
] as const;

// Illustrative meal items kept as Uzbek-Latin examples (local foods); these are
// not localized per-locale because they are concrete example menus, and they
// render the same regardless of UI language with the labels translated.
const MEAL_ITEMS: Record<string, string> = {
  breakfast: "Tuxumli omlet, non, pomidor / yulaf bo'tqasi + mevalar",
  snack1: "Yogurt + yong'oq + banan",
  snack2: "Olma + bodom",
  lunch: "Go'shtli osh yoki sabzavotli sho'rva, salat, ayran",
  pre: "Non + asal + banan",
  post: "Tovuq ko'ksi + guruch + sabzavotlar",
  dinner: "Baliq yoki sho'rva + non + mevalar",
};

const DISABILITY_POINTS: Record<string, string[]> = {
  sci: [
    "Kaloriya ehtiyoji 20-30% kamroq bo'lishi mumkin",
    "Suv iste'molini nazorat qilish",
    "Ich kelishi uchun tolali ovqatlar",
    "D vitamini va kalsiy qo'shimchasi",
  ],
  cp: [
    "Yutish qiyin bo'lsa — quyuqroq taomlar",
    "Energiya sarfi yuqoriroq — ko'proq kaloriya",
    "Mayda bo'lakli taomlar tavsiya etiladi",
    "Kalsiy va temir qo'shimchasi",
  ],
  amp: [
    "Energiya ehtiyoji o'zgaradi",
    "Suyak sog'ligi uchun kalsiy va D vitamini",
    "Yara tuzalishi uchun sink va S vitamini",
    "Suv balansi muhim",
  ],
};

export function NutritionGuidance({ onBack }: Props) {
  const { t } = useTranslation('sports');

  const renderPlan = (titleKey: string, plan: MealItem[], calories: string) => (
    <div
      style={{
        background: 'white',
        borderRadius: '16px',
        padding: '1.5rem',
        border: '1.5px solid #e5e7eb',
        marginBottom: '1rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t(titleKey)}</h3>
        <span className="sp-badge" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>
          <Calculator size={11} aria-hidden="true" /> {t('nutrition.calories', { range: calories })}
        </span>
      </div>
      <ul className="sp-workout-list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {plan.map((m) => (
          <li key={`${titleKey}-${m.time}`} className="sp-workout-item" style={{ padding: '0.75rem 1rem' }}>
            <span style={{ fontWeight: 700, color: '#047857', fontSize: '0.8rem', width: '46px', flexShrink: 0 }}>{m.time}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{t(`nutrition.meal.${m.mealKey}`)}</div>
              <div style={{ fontSize: '0.75rem', color: '#4b5563' }}>{MEAL_ITEMS[m.itemsKey]}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('nutrition.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('nutrition.subtitle')}</p>

      {/* Fundamentals */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>
          {t('nutrition.fundamentals')}
        </h2>
        <div className="sp-nutrition-grid">
          {CARD_KEYS.map((c) => (
            <div key={c.key} className="sp-nutrition-card">
              <div className="sp-nutrition-emoji" aria-hidden="true">
                {c.emoji}
              </div>
              <h3 className="sp-nutrition-title">{t(`nutrition.cards.${c.key}_title`)}</h3>
              <div className="sp-nutrition-desc">{t(`nutrition.cards.${c.key}_desc`)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Meal plans */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>
          {t('nutrition.meal_plans')}
        </h2>
        {renderPlan('nutrition.plan_strength_title', STRENGTH_PLAN, '2800–3200')}
        {renderPlan('nutrition.plan_wellness_title', WELLNESS_PLAN, '2000–2400')}
      </div>

      {/* Disability-specific */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>
          {t('nutrition.by_disability')}
        </h2>
        <div className="sp-nutrition-grid">
          {DISABILITY_KEYS.map((d) => (
            <div key={d.key} className="sp-nutrition-card">
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }} aria-hidden="true">
                {d.emoji}
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>{t(`nutrition.disability.${d.key}_title`)}</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {DISABILITY_POINTS[d.key]?.map((p) => (
                  <li key={p} style={{ fontSize: '0.8rem', color: '#4b5563', padding: '0.3rem 0', display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: '#047857' }} aria-hidden="true">
                      •
                    </span>{' '}
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div
        role="note"
        style={{
          display: 'flex',
          gap: '0.6rem',
          background: '#fffbeb',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          border: '1px solid #fde68a',
          fontSize: '0.82rem',
          color: '#92400e',
          lineHeight: 1.5,
        }}
      >
        <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <span>{t('nutrition.disclaimer')}</span>
      </div>
    </div>
  );
}
