/**
 * NutritionGuidance — Nutrition for athletes with disabilities
 */
import { ArrowLeft, Utensils, Apple, Droplets, Pill, Calculator } from 'lucide-react';

interface Props { onBack: () => void; }

const NUTRITION_CARDS = [
  {
    emoji: '🥗', title: "Asosiy ovqatlanish tamoyillari",
    desc: "Sportchilar uchun oqsillar, uglevodlar va yog'lar balansi. Kundalik kaloriya ehtiyojini hisoblash.",
    color: '#d1fae5',
  },
  {
    emoji: '🍖', title: "Oqsil manbaalari",
    desc: "Go'sht, baliq, tuxum, loviya va boshqa mahalliy oqsil manbaalari. Mushak qurish uchun kerakli miqdor.",
    color: '#dbeafe',
  },
  {
    emoji: '🍚', title: "Energiya uchun uglevodlar",
    desc: "Guruch, non, kartoshka va mevalar. Mashqdan oldin va keyin to'g'ri ovqatlanish.",
    color: '#fef3c7',
  },
  {
    emoji: '🥑', title: "Sog'lom yog'lar",
    desc: "Pista, yong'oq, zaytun moyi va baliq yog'i. Miya va yurak salomatligi uchun.",
    color: '#d1fae5',
  },
  {
    emoji: '💧', title: "Suvlanish va gidratatsiya",
    desc: "Mashq paytida va kundalik suv iste'moli. Orqa miya jarohati bo'lganda alohida e'tibor.",
    color: '#e0f2fe',
  },
  {
    emoji: '🍌', title: "Mashqdan oldin ovqatlanish",
    desc: "Mashqdan 1-2 soat oldin yengilroq taom. Energiya beruvchi banan, yulaf bo'tqasi, non.",
    color: '#fef9c3',
  },
  {
    emoji: '🥛', title: "Mashqdan keyin tiklash",
    desc: "Mashqdan 30 daqiqa ichida oqsil + uglevodli taom. Mushak tiklanishi uchun zarur.",
    color: '#fce7f3',
  },
  {
    emoji: '🫐', title: "Vitaminlar va minerallar",
    desc: "D vitamini, kalsiy, temir va magniy. Suyak sog'ligi va immunitet uchun.",
    color: '#ede9fe',
  },
];

const MEAL_PLANS = [
  {
    title: "💪 Kuch oshirish rejasi",
    meals: [
      { time: "07:00", meal: "Nonushta", items: "Tuxumli omlet (3 ta), non, pomidor, choy" },
      { time: "10:00", meal: "Yengil taom", items: "Yogurt + yong'oq + banan" },
      { time: "13:00", meal: "Tushlik", items: "Go'shtli osh, salat, ayran" },
      { time: "16:00", meal: "Mashqdan oldin", items: "Non + asal + banan" },
      { time: "18:30", meal: "Mashqdan keyin", items: "Tovuq ko'ksi + guruch + sabzavotlar" },
      { time: "21:00", meal: "Kechki ovqat", items: "Sho'rva + non + mevalar" },
    ],
    calories: "2800-3200 kkal",
  },
  {
    title: "🧘 Umumiy salomatlik rejasi",
    meals: [
      { time: "07:30", meal: "Nonushta", items: "Yulaf bo'tqasi + mevalar + asal" },
      { time: "10:00", meal: "Yengil taom", items: "Olma + bodom" },
      { time: "13:00", meal: "Tushlik", items: "Sabzavotli sho'rva + non + sut" },
      { time: "16:00", meal: "Yengil taom", items: "Quruq mevalar + choy" },
      { time: "19:00", meal: "Kechki", items: "Baliq + sabzavot salatasi + guruch" },
    ],
    calories: "2000-2400 kkal",
  },
];

const DISABILITY_NUTRITION = [
  {
    emoji: '🦽', title: "Orqa miya jarohati",
    points: ["Kaloriya ehtiyoji 20-30% kamroq", "Suv iste'molini nazorat qilish", "Ich kelishi uchun tolali ovqatlar", "D vitamini va kalsiy qo'shimchasi"],
  },
  {
    emoji: '🧠', title: "Serebral falaj",
    points: ["Yutuish qiyinligi bo'lsa — quyuqroq taomlar", "Energiya sarfi yuqoriroq — ko'proq kaloriya", "Mayda bo'lakli taomlar tavsiya etiladi", "Kalsiy va temir qo'shimchasi"],
  },
  {
    emoji: '🦿', title: "Amputatsiya",
    points: ["Energiya ehtiyoji o'zgaradi", "Suyak sog'ligi uchun kalsiy va D vitamini", "Yaraning tuzalishi uchun sink va S vitamini", "Suv balansi muhim"],
  },
];

export function NutritionGuidance({ onBack }: Props) {
  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🥗 Ovqatlanish bo'yicha qo'llanma
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Mahalliy o'zbek taomlari asosida sportchilar uchun ovqatlanish maslahatlar
      </p>

      {/* Nutrition fundamentals */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>📚 Asosiy bilimlar</h2>
        <div className="sp-nutrition-grid">
          {NUTRITION_CARDS.map(c => (
            <div key={c.title} className="sp-nutrition-card" tabIndex={0} role="article">
              <div className="sp-nutrition-emoji">{c.emoji}</div>
              <div className="sp-nutrition-title">{c.title}</div>
              <div className="sp-nutrition-desc">{c.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Meal plans */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>🍽️ Kundalik ovqatlanish rejalari</h2>
        {MEAL_PLANS.map(plan => (
          <div key={plan.title} style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{plan.title}</h3>
              <span className="sp-badge" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>
                <Calculator size={11} /> {plan.calories}
              </span>
            </div>
            <div className="sp-workout-list">
              {plan.meals.map(m => (
                <div key={m.time} className="sp-workout-item" style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ fontWeight: 700, color: '#059669', fontSize: '0.8rem', width: '42px', flexShrink: 0 }}>{m.time}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{m.meal}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{m.items}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Disability-specific nutrition */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>♿ Nogironlik turiga qarab ovqatlanish</h2>
        <div className="sp-trainer-grid">
          {DISABILITY_NUTRITION.map(d => (
            <div key={d.title} style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{d.emoji}</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>{d.title}</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {d.points.map(p => (
                  <li key={p} style={{ fontSize: '0.8rem', color: '#6b7280', padding: '0.3rem 0', display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: '#059669' }}>•</span> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '1rem 1.25rem', border: '1px solid #fde68a', fontSize: '0.8rem', color: '#92400e', lineHeight: 1.5 }}>
        ⚠️ <strong>Muhim eslatma:</strong> Bu ma'lumotlar umumiy tavsiya sifatida berilgan. Shaxsiy ovqatlanish rejasi uchun shifokor yoki dietologga murojaat qiling. IMKON Sog'liq modulida mutaxassislar bilan bog'lanishingiz mumkin.
      </div>
    </div>
  );
}
