import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; onGoCoach: () => void; }

const EMOTIONAL_JOURNEY = [
  { emoji: '💔', title: "Diagnoz jarayoni", desc: "Dastlabki his-tuyg'ular, qabul qilish va oldinga harakat" },
  { emoji: '🌊', title: "Qayg'u va qabul qilish sikllari", desc: "Bu hissiyotlar normal — ularni boshqarish usullari" },
  { emoji: '😰', title: "Parvarish charchog'ini boshqarish", desc: "O'zingizga g'amxo'rlik qilish — bola uchun eng muhim qadam" },
  { emoji: '💑', title: "Nikoh va munosabatlarga ta'sir", desc: "Juftlik sifatida qo'llab-quvvatlash, muloqot usullari" },
  { emoji: '🤝', title: "Yakkalanish va hamjamiyat", desc: "Boshqa ota-onalar bilan aloqalar orqali kuch topish" },
  { emoji: '🌟', title: "Umid va bayram", desc: "Har bir kichik yutuq — katta g'alabadir" },
];

const LONG_TERM = [
  { emoji: '💰', title: "Moliyaviy rejalashtirish", desc: "Umr bo'yi parvarish uchun moliyaviy strategiya" },
  { emoji: '🏦', title: "Maxsus ehtiyoj fondlari", desc: "Trust fondlari va jamg'armalar tuzish" },
  { emoji: '📋', title: "Vasiylik o'tkazish", desc: "18 yoshga yetganda huquqiy o'zgarishlar" },
  { emoji: '🏠', title: "Uy-joy rejalashtirish", desc: "Kelajakda qayerda yashashi haqida" },
  { emoji: '📜', title: "Vasiyatnoma rejalar", desc: "Agar biz bo'lmasak, kim g'amxo'rlik qiladi" },
];

const SIBLINGS = [
  { emoji: '👧', title: "Aka-uka/opalarga tushuntirish", desc: "Yoshiga qarab nogironlik haqida gapirish" },
  { emoji: '⚖️', title: "Ota-onalik vazifasidan saqlash", desc: "Kattaroq bolalarni haddan tashqari yuklamaslik" },
  { emoji: '💝', title: "Hissiy qo'llab-quvvatlash", desc: "Aka-uka/opalarning o'z hissiyotlari ham muhim" },
  { emoji: '🔮', title: "Kelajakdagi mas'uliyat", desc: "Aka-uka/opalarning kelgusidagi o'rni haqida ochiq suhbat" },
];

const TRANSITION = [
  { emoji: '🎂', title: "18 yoshga yetganda", desc: "Huquqiy maqom, qaror qabul qilish, tibbiy ruxsatlar" },
  { emoji: '🎓', title: "Ta'lim o'tish davri", desc: "Maktabdan oliy ta'limga, so'ngra ishga o'tish" },
  { emoji: '🏡', title: "Mustaqil yashash", desc: "Qachon va qanday qilib bola uydan chiqadi" },
  { emoji: '🤲', title: "Muxtorlik vs autonomiya", desc: "G'amxo'rlik va mustaqillik o'rtasidagi muvozanat" },
];

const GRANDPARENTS = [
  { emoji: '👴', title: "Buvi-bobilarga tushuntirish", desc: "Nogironlik haqida avlodlar o'rtasidagi suhbat" },
  { emoji: '🤝', title: "Yordam olish", desc: "Buvi-bobolarni parvarishga jalb qilish usullari" },
  { emoji: '💬', title: "Fikrlarni boshqarish", desc: "Keksa avlod bilan kelishmovchiliklarni hal qilish" },
];

function SectionBlock({ title, items }: { title: string; items: { emoji: string; title: string; desc: string }[] }) {
  return (
    <div className="pr-section">
      <h2 className="pr-section-title">{title}</h2>
      {items.map(i => (
        <div key={i.title} className="pr-topic-row" tabIndex={0} role="article" aria-label={i.title}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #dbeafe, #ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{i.emoji}</div>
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

export function ParentsOfPWDHub({ onBack, onGoCoach }: Props) {
  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <div style={{ background: 'linear-gradient(135deg, #dbeafe, #ede9fe)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #bfdbfe', marginBottom: '2rem' }}>
        <h1 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#1e40af', marginBottom: '0.5rem' }}>👶 Nogironligi bor bolalar ota-onalari uchun</h1>
        <p style={{ fontSize: '0.85rem', color: '#3730a3', lineHeight: 1.6 }}>
          Siz kuchli ota-onasiz. Bu yo'l oson emas, lekin siz yolg'iz emassiz. Bu yerda chuqurroq resurslar, uzoq muddatli rejalashtirish va hissiy qo'llab-quvvatlash bor.
        </p>
        <button className="pr-btn pr-btn-primary" onClick={onGoCoach} style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>🤖 AI maslahatchi bilan gaplashing</button>
      </div>

      <SectionBlock title="💜 Hissiy safar" items={EMOTIONAL_JOURNEY} />
      <SectionBlock title="📋 Uzoq muddatli rejalashtirish" items={LONG_TERM} />
      <SectionBlock title="👨‍👧‍👦 Aka-uka/opalar dinamikasi" items={SIBLINGS} />
      <SectionBlock title="🎓 Kattalar hayotiga o'tish" items={TRANSITION} />
      <SectionBlock title="👴 Buvi-bobolar ishtiroki" items={GRANDPARENTS} />
    </div>
  );
}
