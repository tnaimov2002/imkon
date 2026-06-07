import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; }

const FOR_FAMILY = [
  { emoji: '🤝', title: "Ularning holatini tushunish", desc: "Ruhiy salomatlik kasalliklari haqida oila a'zolari uchun tushuntirish" },
  { emoji: '💬', title: "Qanday gaplashish kerak", desc: "Nima deyish va nima demaslik kerakligi haqida maslahatlar" },
  { emoji: '⚖️', title: "Yordam, lekin qaramlik emas", desc: "Qo'llab-quvvatlash va qaramlik o'rtasidagi farq" },
  { emoji: '🆘', title: "Inqiroz paytida nima qilish", desc: "Yaqiningiz inqirozda bo'lganda qanday harakat qilish" },
  { emoji: '💆', title: "O'zingizga g'amxo'rlik", desc: "G'amxo'rlik beruvchining ruhiy salomatligi ham muhim" },
  { emoji: '👪', title: "Oilaviy terapiya", desc: "Oila bo'lib professional yordam olish imkoniyatlari" },
];

const DUAL_CARE = [
  { emoji: '♿', title: "Ikki holat — bir odam", desc: "Nogironlik va ruhiy kasallik birgalikda qanday ta'sir qiladi" },
  { emoji: '🚫', title: "Stigmani engish", desc: "\"Nogironlik ruhiy kasallikka sabab\" mifini buzish" },
  { emoji: '👩‍⚕️', title: "Ikki yo'nalishli parvarish", desc: "Ikki sohada bir vaqtda yordam olish" },
  { emoji: '🏥', title: "Tizimda navigatsiya", desc: "Tibbiy va ruhiy yordam tizimimida yo'l topish" },
];

const FOR_CHILDREN = [
  { emoji: '👧', title: "Yoshga qarab tushuntirish", desc: "Ota-onaning ruhiy kasalligi haqida bolaga qanday tushuntirish" },
  { emoji: '💝', title: "Bolaning ruhiy salomatligi", desc: "Ota-onaning holati bolaga qanday ta'sir qilishi" },
  { emoji: '👩‍⚕️', title: "Professional yordam", desc: "Bolalar uchun maxsus psixologik yordam" },
];

function Section({ title, items }: { title: string; items: { emoji: string; title: string; desc: string }[] }) {
  return (
    <div className="mh-section">
      <h2 className="mh-section-title">{title}</h2>
      {items.map(i => (
        <div key={i.title} className="mh-topic-row" tabIndex={0} role="article" aria-label={i.title}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{i.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{i.title}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{i.desc}</div>
          </div>
          <ChevronRight size={16} style={{ color: '#d1d5db' }} />
        </div>
      ))}
    </div>
  );
}

export function FamilyMentalHealth({ onBack }: Props) {
  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>👪 Oila uchun ruhiy salomatlik</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Oila a'zolari uchun alohida resurslar va maslahatlar</p>

      <Section title="🤝 Ruhiy kasalligi bor yaqiningiz uchun" items={FOR_FAMILY} />
      <Section title="♿ Nogironlik + ruhiy salomatlik" items={DUAL_CARE} />
      <Section title="👧 Ruhiy kasalligi bor ota-onalar bolalari uchun" items={FOR_CHILDREN} />
    </div>
  );
}
