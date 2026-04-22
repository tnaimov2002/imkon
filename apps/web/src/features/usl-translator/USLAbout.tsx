import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; }

export function USLAbout({ onBack }: Props) {
  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>ℹ️ O'zbek imo-ishora tili haqida</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>UzISL — O'zbekiston imo-ishora tili</p>

      <div className="usl-section">
        {[
          { emoji: '📜', title: "Tarix", desc: "O'zbek imo-ishora tili 1920-yillardan beri rivojlanib kelmoqda. Sovet davrida rus imo-ishora tilining ta'sirida shakllangan, ammo mustaqillikdan keyin o'z yo'lini topmoqda." },
          { emoji: '📊', title: "Statistika", desc: "O'zbekistonda 500 000+ kar va zaif eshituvchi shaxslar yashaydi. 280+ maxsus maktab va 15+ oliy ta'lim muassasasi mavjud." },
          { emoji: '⚖️', title: "Qonun", desc: "2020-yilda O'zbekiston Respublikasi Prezidentining qarori bilan imo-ishora tili rasman tan olingan. Davlat xizmatlari imo-ishora tilida ko'rsatilishi shart." },
          { emoji: '🏫', title: "Ta'lim", desc: "Maxsus maktablarda UzISL o'qitiladi. O'rgatish markazlari va onlayn kurslar mavjud. IMKON platformasi esa bepul o'rganish imkoniyatini beradi." },
          { emoji: '🌍', title: "Xalqaro", desc: "UzISL xalqaro imo-ishora tilidan (ISL) farq qiladi. Ammo asosiy tuzilma o'xshash: qo'l shakli + harakat + yuz ifodasi + tana holati." },
          { emoji: '🧠', title: "AI texnologiya", desc: "IMKON MediaPipe Hands va TensorFlow.js yordamida qo'l harakatlarini tanib oladi. 21 nuqtali qo'l skeleti modeli ishlatiladi." },
          { emoji: '🤝', title: "Jamiyat", desc: "O'zbekiston kar va zaif eshituvchilar jamiyati (O'zKZEJ) — 1930-yilda tashkil etilgan. 73 ta hududiy bo'lim mavjud." },
        ].map(item => (
          <div key={item.title} style={{ background: 'white', borderRadius: '14px', padding: '1rem 1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{item.emoji}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.25rem' }}>{item.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
