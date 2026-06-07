import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, AlertTriangle } from 'lucide-react';

interface Props { onBack: () => void; }
interface Message { role: 'user' | 'ai' | 'system'; text: string; }

const SUGGESTIONS = [
  "Aravachada bolani qanday cho'militiraman?",
  "8 yoshli autizmli bolam meltdown qilyapti. Nima qilaman?",
  "Ko'r ota sifatida bolaning uy vazifasiga qanday yordam beraman?",
  "Bolam yangi tashxis oldi. Boshqa bolalarimga qanday tushuntiraman?",
  "Surunkali og'riq paytida qanday yaxshi ota-ona bo'laman?",
  "Chaqaloqni bir qo'l bilan qanday parvarishlash mumkin?",
];

export function AIParentingCoach({ onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', text: '⚠️ Bu AI maslahatchi — shifokor yoki terapevt o\'rnini bosmaydi. Tibbiy savollar uchun pediatr bilan bog\'laning.' },
    { role: 'ai', text: "Assalomu alaykum! 👋 Men IMKON Ota-Onalik maslahatchisiman. Farzand tarbiyalash bo'yicha amaliy maslahatlar beraman.\n\nMen sizga qanday yordam bera olaman? Biror vaziyatni tasvirlab bering yoki pastdagi tavsiyalardan tanlang." },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const AI_RESPONSES: Record<string, string> = {
    "cho'militiraman": "Aravachada bolani cho'miltirishning bir necha usuli bor:\n\n1️⃣ **Past vannachadan foydalaning** — pol darajasidagi vannachalar eng xavfsiz\n2️⃣ **Surishmaydigan o'rindiq** — bolani ushlab turuvchi maxsus o'rindiq\n3️⃣ **Dastaklar** — vanna yon tomonlaridagi dastaklar\n4️⃣ **Harorat nazorati** — avtomatik termostat\n5️⃣ **Barcha kerakli narsalarni oldindan tayyorlang** — sochiq, sovun, kiyim\n\n⚕️ Xavfsiz usullar uchun ergoterapeut bilan maslahatlashish tavsiya etiladi.",
    "meltdown": "Autizmli bolada meltdown paytida:\n\n1️⃣ **Xavfsizlikni ta'minlang** — atrofdagi xavfli narsalarni olib tashlang\n2️⃣ **Ovozni pasaytiring** — past, tinch ovoz bilan gapiring\n3️⃣ **Jismoniy makon bering** — haddan tashqari tegmang\n4️⃣ **Sensory muhitni kamaytiring** — chiroqlarni pasaytiring, ovozlarni o'chiring\n5️⃣ **Kutib turing** — meltdown o'z-o'zidan tugaydi\n6️⃣ **Keyin gaplashing** — tinchlangach, nima bo'lganini muhokama qiling\n\n💡 Regular meltdownlar haqida bolangizning terapevtini xabardor qiling.",
    "ko'r": "Ko'r ota-ona sifatida uy vazifasiga yordam berish:\n\n1️⃣ **Ekran o'quvchi dasturlar** — bola o'qiydi, siz eshitasiz\n2️⃣ **Ovozli kitoblar** — audio va Braille materiallar\n3️⃣ **Tuzilmaviy vaqt** — har kuni bir xil vaqtda uy vazifasi\n4️⃣ **O'qituvchi bilan aloqa** — elektron pochta orqali vazifalarni olish\n5️⃣ **Bolani o'z-o'zini nazorat qilishga o'rgating** — mustaqillik rivojlantirish\n6️⃣ **Maxsus texnologiyalar** — raqamli darsliklar va ovozli tizimlar\n\n🏫 Maktab bilan matbuot formatdagi materiallar haqida gapishing.",
    "tashxis": "Yangi tashxis haqida boshqa bolalarga tushuntirish:\n\n1️⃣ **Yoshiga qarab gapiring** — oddiy va aniq so'zlar ishlating\n2️⃣ **Halol bo'ling** — haqiqatni yashirmang, lekin umid bering\n3️⃣ **Ularning hissiyotlarini tan oling** — qo'rqish, g'azab, qayg'u normal\n4️⃣ **Savollar uchun joy qoldiring** — har doim savol berishi mumkinligini ayting\n5️⃣ **Oddiy tushuntiring** — 'akangizning miyasi biroz boshqacha ishlaydi'\n6️⃣ **Ularning o'rni haqida** — ular yordamchi bo'lishi mumkin, lekin mas'ul emas\n\n💬 Oilaviy terapevt bu suhbatlarda yordam berishi mumkin.",
    "og'riq": "Surunkali og'riq paytida yaxshi ota-onalik:\n\n1️⃣ **Halol bo'ling** — bolaga tushuntiring: 'bugun meni og'riq bezovta qilyapti'\n2️⃣ **Energiyani boshqaring** — eng muhim ishlarni energiya bor paytda qiling\n3️⃣ **Yordam so'rang** — oila, do'stlar, jamiyatdan\n4️⃣ **Past energiyali faoliyatlar** — kitob o'qish, o'yin, quchoqlash\n5️⃣ **Tartib yarating** — bolanga barqarorlik bering\n6️⃣ **O'zingizga g'amxo'rlik** — sizning salomatingiz = bolaning salomatligi\n\n❤️ Mukammal ota-ona bo'lish shart emas — yetarli ota-ona bo'lish kifoya.",
    "bir qo'l": "Bir qo'l bilan chaqaloq parvarishi:\n\n1️⃣ **Maxsus ko'krak bog'lash** — bir qo'lli foydalanish uchun sling/wrap\n2️⃣ **Ko'tarish texnikasi** — oyoqlar orasiga qo'yib, tanaga tortish\n3️⃣ **Taglik almashtirish** — pol darajasidagi past joy, oyoqlar bilan ushlab turish\n4️⃣ **Emizish yostig'i** — bolani bir joyda ushlab turuvchi maxsus yostiq\n5️⃣ **Shisha ushlagich** — bir qo'lli foydalanish uchun\n6️⃣ **Kiyim almashtirish** — ilgakli kiyimlar, tugmasiz uslub\n\n🔧 Ergoterapeut individulalashtirilgan yechimlar topishda yordam beradi.",
  };

  const handleSend = () => {
    if (!input.trim() || loading) return;
    const q = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    setTimeout(() => {
      const key = Object.keys(AI_RESPONSES).find(k => q.toLowerCase().includes(k));
      const response = (key ? AI_RESPONSES[key] : undefined) ?? "Rahmat, savolingizni tushundim. Bu mavzu bo'yicha sizga amaliy maslahatlar beraman:\n\n1️⃣ Har bir bola va oila noyob — sizga mos yechim topish muhim\n2️⃣ Professional maslahat olishdan tortinmang — bu kuchlilik belgisi\n3️⃣ Boshqa ota-onalar tajribasidan o'rganing — hamjamiyat kuchi katta\n\nBatafsil savol bersangiz, aniqroq maslahat bera olaman. 💕";
      setMessages(prev => [...prev, { role: 'ai' as const, text: response }]);
      setLoading(false);
    }, 1200);
  };

  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="pr-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🤖 AI Ota-Onalik Maslahatchisi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.8rem', marginBottom: '1rem' }}>Farzand tarbiyalash bo'yicha shaxsiy maslahatlar</p>

      <div className="pr-chat-container">
        <div className="pr-chat-messages">
          {messages.map((m, i) => <div key={i} className={`pr-msg pr-msg-${m.role}`} style={{ whiteSpace: 'pre-line' }}>{m.text}</div>)}
          {loading && <div className="pr-msg pr-msg-ai" style={{ opacity: 0.6 }}>Javob yozilyapti...</div>}
          <div ref={endRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 2 && (
          <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderTop: '1px solid #f3f4f6' }}>
            {SUGGESTIONS.slice(0, 3).map(s => <button key={s} className="pr-badge pr-badge-rose" style={{ cursor: 'pointer', fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => { setInput(s); }}>{s.slice(0, 40)}...</button>)}
          </div>
        )}

        <div className="pr-chat-input-area">
          <input className="pr-chat-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Savolingizni yozing..." aria-label="Savol yozish" />
          <button className="pr-btn pr-btn-primary" onClick={handleSend} disabled={loading} style={{ padding: '0.5rem 1rem' }}><Send size={16} /></button>
        </div>
      </div>

      <div style={{ marginTop: '1rem', background: '#fef3c7', borderRadius: '12px', padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start', border: '1px solid #fde68a' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} />
        <p style={{ fontSize: '0.75rem', color: '#92400e', lineHeight: 1.5 }}>Bu AI maslahatchi tibbiy yoki psixologik yordam o'rnini bosmaydi. Tashvish bo'lsa — pediatr yoki oilaviy terapevt bilan bog'laning.</p>
      </div>
    </div>
  );
}
