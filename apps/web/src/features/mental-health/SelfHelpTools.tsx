import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface Props { onBack: () => void; }

const MOODS = ['😢', '😟', '😐', '🙂', '😊', '😄', '🤩'];

const TOOLS = [
  { emoji: '📊', title: "Kayfiyat kuzatuvi", desc: "Har kuni kayfiyatingizni yozib boring, o'zgarishlarni kuzating", active: true },
  { emoji: '🧘', title: "Yo'naltirilgan meditatsiya", desc: "5, 10, 20 daqiqalik o'zbek tilidagi meditatsiyalar", items: ['Anxiyeteni kamaytirish', 'Uyqu uchun', "Og'riq uchun", 'Qabul qilish'] },
  { emoji: '🌬️', title: "Nafas mashqlari", desc: "4-7-8 texnikasi, quti nafasi, vizual yo'llanma", items: ['Box breathing', '4-7-8 nafas', 'Chuqur nafas'] },
  { emoji: '🖐️', title: "Grounding texnikalari", desc: "5-4-3-2-1 sezgi mashqi, sovuq suv, harakatli diqqat", items: ['5-4-3-2-1 mashq', 'Sovuq suv', 'Diqqatli yurish'] },
  { emoji: '📝', title: "CBT vositalari", desc: "Fikr yozuvlari, kognitiv buzilishlar, xulq faollashtirish", items: ['Fikr yozuvi', 'Kognitiv buzilishlar', 'Xulq rejasi'] },
  { emoji: '📓', title: "Kundalik", desc: "Shaxsiy yozuvlar, minnatdorlik, erkin yozish", items: ['Erkin yozish', 'Minnatdorlik', 'Kayfiyat kundaligi'] },
  { emoji: '😴', title: "Uyqu gigienas", desc: 'Uyqu sifatini yaxshilash, rejim yaratish', items: ['Uyqu rejimi', 'Dam olish', 'Muhit yaratish'] },
  { emoji: '⏰', title: "Tashvish vaqti", desc: "Rejali tashvish sessiyalari — kunning qolgan qismida erkin", items: ['15 daqiqa', 'Tashvish ro\'yxati', 'Yechim topish'] },
  { emoji: '😬', title: "Ijtimoiy anxiyete toolkiti", desc: "Bosqichma-bosqich yaqinlashish, ssenariylar, tiklanish", items: ['Gradual exposure', 'Suhbat skripti', 'Tiklanish'] },
  { emoji: '😡', title: "G'azab boshqarish", desc: "Tetikchilar, javob rejasi, tinchlanish texnikalari", items: ['Tetikchilar', 'Tinchlanish', 'Muloqot'] },
];

export function SelfHelpTools({ onBack }: Props) {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🧘 O'z-o'ziga yordam vositalari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Ilmiy asoslangan o'z-o'ziga yordam texnikalari</p>

      {/* Daily mood */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', textAlign: 'center' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>Bugungi kayfiyatingiz qanday?</h3>
        <div className="mh-mood-grid">
          {MOODS.map((m, i) => (
            <button key={i} className={`mh-mood-btn ${selectedMood === i ? 'selected' : ''}`} onClick={() => setSelectedMood(i)} aria-label={`Kayfiyat ${i + 1}/7`}>{m}</button>
          ))}
        </div>
        {selectedMood !== null && <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>✅ Kayfiyatingiz saqlandi! Har kuni kuzating.</p>}
      </div>

      <div className="mh-grid">
        {TOOLS.map(t => (
          <div key={t.title} className="mh-card" tabIndex={0} role="article" aria-label={t.title}>
            <div className="mh-card-banner" style={{ background: 'var(--mh-gradient)' }}>{t.emoji}</div>
            <div className="mh-card-body">
              <div className="mh-card-title">{t.title}</div>
              <div className="mh-card-desc">{t.desc}</div>
              {'items' in t && t.items && (
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  {t.items.map(item => <span key={item} className="mh-badge mh-badge-violet">{item}</span>)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
