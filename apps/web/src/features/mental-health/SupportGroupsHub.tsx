import { ArrowLeft, Users, Calendar, MessageCircle } from 'lucide-react';

interface Props { onBack: () => void; }

const GROUPS = [
  { emoji: '😔', name: "Depressiya qo'llab-quvvatlash", desc: "Depressiya bilan kurashayotganlar uchun xavfsiz joy", members: 45, format: 'Virtual', schedule: "Har hafta seshanba, 19:00", facilitator: "Malika U., psixolog" },
  { emoji: '😰', name: "Anxiyete guruhi", desc: "Anxiyete bilan birgalikda ishlash", members: 38, format: 'Virtual', schedule: "Har hafta payshanba, 20:00", facilitator: "Rustam X., terapevt" },
  { emoji: '💔', name: "Qayg'u va yo'qotish", desc: "Nogironlik bilan bog'liq qayg'u va yo'qotish hissi", members: 22, format: 'Virtual', schedule: "Har 2 haftada shanba, 16:00", facilitator: "Shoira R., psixolog" },
  { emoji: '💊', name: "Surunkali kasallik qo'llab-quvvatlash", desc: "Surunkali kasallik bilan yashash va ruhiy salomatlik", members: 30, format: 'Virtual', schedule: "Har hafta juma, 18:00", facilitator: "Nodira K., psixolog" },
  { emoji: '🤝', name: "Parvarish beruvchilar guruhi", desc: "Nogironligi bor shaxslarga g'amxo'rlik qiluvchilar uchun", members: 28, format: 'Yuzma-yuz', schedule: "Har oyning 2-shanbasi, 15:00", facilitator: "Dilnoza T., terapevt" },
  { emoji: '🧓', name: "Keksalar ruhiy salomatligi", desc: "50 yoshdan oshgan shaxslar uchun", members: 18, format: 'Virtual', schedule: "Har hafta chorshanba, 14:00", facilitator: "Botir N., psixolog" },
  { emoji: '👩', name: "Ayollar ruhiy salomatligi", desc: "Ayollarga xos ruhiy salomatlik masalalari", members: 35, format: 'Virtual', schedule: "Har hafta dushanba, 20:00", facilitator: "Malika U., psixolog" },
  { emoji: '👨', name: "Erkaklar ruhiy salomatligi", desc: "Erkaklar uchun ochiq va xavfsiz muhit", members: 20, format: 'Virtual', schedule: "Har hafta shanba, 19:00", facilitator: "Davron A., psixolog" },
  { emoji: '🎓', name: "Yoshlar va o'smirlar", desc: "16-25 yoshdagi yosh insonlar uchun", members: 42, format: 'Virtual', schedule: "Har hafta yakshanba, 18:00", facilitator: "Jasur M., psixolog" },
  { emoji: '♿', name: "Nogironlik va ruhiy salomatlik", desc: "Ikki holat — bitta guruh", members: 25, format: 'Virtual', schedule: "Har hafta seshanba, 20:00", facilitator: "Nodira K., psixolog" },
];

export function SupportGroupsHub({ onBack }: Props) {
  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>👥 Qo'llab-quvvatlash guruhlari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Tengdoshlar bilan birga kuch topish — siz yolg'iz emassiz</p>

      <div className="mh-grid-2">
        {GROUPS.map(g => (
          <div key={g.name} className="mh-therapist-card" tabIndex={0} role="article" aria-label={g.name}>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{g.emoji}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{g.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{g.desc}</div>
              </div>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
              <Users size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {g.members} a'zo ·
              <Calendar size={11} style={{ display: 'inline', verticalAlign: '-2px', marginLeft: '0.3rem' }} /> {g.schedule}
            </div>
            <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '0.5rem' }}>
              <span className="mh-badge mh-badge-violet">{g.format}</span>
              <span className="mh-badge mh-badge-green">{g.facilitator}</span>
            </div>
            <button className="mh-btn mh-btn-primary" style={{ width: '100%', fontSize: '0.8rem' }}>Qo'shilish</button>
          </div>
        ))}
      </div>
    </div>
  );
}
