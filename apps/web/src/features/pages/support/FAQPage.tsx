import { useState } from 'react';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup, type AccordionItem } from '../_shared';
import { Search } from 'lucide-react';

interface FAQCategory {
  key: string;
  label: string;
  items: AccordionItem[];
}

const FAQ_DATA: FAQCategory[] = [
  {
    key: 'general',
    label: "Umumiy savollar",
    items: [
      { question: "IMKON nima?", answer: "IMKON — O'zbekistondagi nogironligi bo'lgan shaxslar uchun ta'lim, ish, salomatlik va ijtimoiy yordam xizmatlarini birlashtirgan bepul raqamli platforma. Sun'iy intellekt har bir foydalanuvchiga mos takliflar beradi." },
      { question: "IMKON bepulmi?", answer: "Ha, IMKON to'liq bepul. Ro'yxatdan o'tish, kurslar, ish qidirish, AI yordamchi — barchasi bepul. Platforma davlat va xalqaro tashkilotlar tomonidan qo'llab-quvvatlanadi." },
      { question: "Kim ro'yxatdan o'tishi mumkin?", answer: "O'zbekiston Respublikasi fuqarosi yoki qonuniy rezidenti bo'lgan 18 yoshdan katta shaxslar. 18 yoshdan kichiklar ota-ona/vasiy orqali ro'yxatdan o'tishi mumkin." },
      { question: "Qaysi tillarda ishlaydi?", answer: "IMKON 4 tilda ishlaydi: O'zbek (lotin), O'zbek (kirill), Rus va Ingliz. Tilni istalgan vaqtda o'zgartirishingiz mumkin." },
      { question: "Mobil ilova bormi?", answer: "Hozirda IMKON veb-ilova sifatida ishlaydi va barcha zamonaviy brauzerlarda qulay ishlaydi. Mobil ilova (iOS va Android) 2026 yilning ikkinchi yarmida rejalashtirilgan." },
      { question: "IMKON xavfsizmi?", answer: "Ha. Barcha ma'lumotlar AES-256 shifrlash bilan himoyalangan. Tibbiy ma'lumotlar alohida saqlanadi. WCAG 2.2 AAA standartlariga muvofiq. Row Level Security (RLS) har bir foydalanuvchining faqat o'z ma'lumotlariga kirishini ta'minlaydi." },
      { question: "AI javoblari ishonchli mi?", answer: "AI tavsiyalari maslahat xarakterida. Tibbiy yoki huquqiy qarorlar uchun doimo mutaxassis maslahatini oling. AI javoblari hech qachon shifokor yoki huquqshunos maslahatini almashtirmaydi." },
    ],
  },
  {
    key: 'education',
    label: "Ta'lim moduli",
    items: [
      { question: "Qanday kurslar bor?", answer: "IT (dasturlash, dizayn), til o'rganish, kasbiy ko'nikmalar, tadbirkorlik, san'at va hunarmandchilik — 50 dan ortiq kurs mavjud." },
      { question: "Kurslar qanday formatlarda?", answer: "Video darslar (imo-ishora tarjimasi bilan), matnli qo'llanmalar, interaktiv topshiriqlar va amaliy loyihalar." },
      { question: "Sertifikat olamanmi?", answer: "Ha, kursni muvaffaqiyatli tugatganda davlat tomonidan tan olinadigan raqamli sertifikat beriladi." },
      { question: "AI menga qaysi kursni tavsiya qiladi?", answer: "AI sizning profilingiz (qiziqishlar, kasbiy maqsadlar, nogironlik turi) asosida eng mos kurslarni tanlaydi. Tavsiyalar shaxsiy va real-vaqtda yangilanadi." },
      { question: "Kurs tili qanday?", answer: "Ko'pchilik kurslar o'zbek tilida. Ba'zilari rus va ingliz tillarida. Barcha video kurslarda imo-ishora tarjimasi yoki subfayl mavjud." },
      { question: "Offline kurslar ham bormi?", answer: "Hozirda barcha kurslar onlayn. Lekin ba'zi hamkor tashkilotlar bilan birgalikda tashkil etiladigan offline tadbirlar ham bor." },
    ],
  },
  {
    key: 'employment',
    label: "Ish moduli",
    items: [
      { question: "Ish topish qanday ishlaydi?", answer: "AI sizning ko'nikmalaringiz va imkoniyatlaringiz asosida mos vakansiyalarni topadi. Ishlatiladigan filtrlar: remote/ofis, soha, ish vaqti, nogironlikka moslik." },
      { question: "Ish beruvchilar tekshiriladimi?", answer: "Ha. IMKON faqat nogironligi bo'lgan shaxslarni qabul qilishga tayyor va qonuniy ro'yxatdan o'tgan tashkilotlar bilan ishlaydi." },
      { question: "CV ni AI yaratib berishi mumkinmi?", answer: "Ha! Profilingiz ma'lumotlari asosida AI professional CV tuzadi. Siz tahrirlashingiz va PDF formatda yuklab olishingiz mumkin." },
      { question: "Remote ish imkoniyatlari bormi?", answer: "Ha, ko'pchilik vakansiyalar remote (uydan ishlash) imkoniyatini taklif qiladi. Bu IMKON'ning asosiy ustuvorliklaridan biri." },
      { question: "Soliq imtiyozlari haqida ma'lumot olsam bo'ladimi?", answer: "Ha. Ish beruvchilar uchun nogironligi bo'lgan kadrlarni ishga yollashda O'zbekiston qonunchiligi asosidagi soliq imtiyozlari haqida batafsil ma'lumot mavjud." },
    ],
  },
  {
    key: 'health',
    label: "Salomatlik moduli",
    items: [
      { question: "VITEK nima va u qanday tahlil qilinadi?", answer: "VITEK — Vrachebno-Trudovoy Ekspertnoy Komissiya hujjati. Siz uni skanerdan yoki rasmdan yuklaysiz, AI hujjatni o'qib, sizga tegishli imtiyozlarni ko'rsatadi." },
      { question: "AI tibbiy tashxis qo'yadimi?", answer: "YO'Q. AI faqat dastlabki tahlil va ma'lumot beradi. Tashxis faqat litsenziyali shifokor tomonidan qo'yiladi." },
      { question: "Telemeditsina xizmati qanday ishlaydi?", answer: "Online shifokor maslahatiga yozilasiz, belgilangan vaqtda video qo'ng'iroq orqali suhbat o'tkazasiz. Ko'rish yoki eshitish muammolari bo'lsa, maxsus moslashtirish bor." },
      { question: "Dori-darmon imtiyozlari haqida ma'lumot qayerdan olsam bo'ladi?", answer: "Salomatlik moduli ichida 'Imtiyozlar' bo'limida — nogironlik guruhi va turiga qarab tegishli bepul yoki chegirmali dorilar ro'yxati beriladi." },
      { question: "Favqulodda holatda nima qilish kerak?", answer: "Darhol 103 (tez tibbiy yordam) yoki 1187 (ruhiy sog'liq bo'yicha ishonch telefoni) raqamiga qo'ng'iroq qiling. IMKON bu holatlarda faqat yo'naltiruvchi ma'lumot bera oladi." },
    ],
  },
  {
    key: 'social',
    label: "Ijtimoiy yordam",
    items: [
      { question: "Volontyor yordamini qanday olish mumkin?", answer: "Profilingizda 'Yordam so'rash' tugmasini bosing, turini tanlang (jismoniy yordam, tarjima, hamrohlik, va hokazo). Yaqinatingizdagi volontyorlar sizga taklif yuboradi." },
      { question: "Xayriya kampaniyasi qanday ishlaydi?", answer: "Tekshirilgan va shaffof tizim. Har bir kampaniya IMKON tomonidan ko'rib chiqiladi. Yig'ilgan mablag' ishlatilishining to'liq hisoboti nashr qilinadi." },
      { question: "Men volontyor bo'lsam bo'ladimi?", answer: "Albatta! Ro'yxatdan o'ting, 'Volontyor' profilini tanlang, ko'rsata oladigan yordam turlarini belgilang. Tizim sizni yaqin atrofdagi yordam kerak bo'lgan shaxslarga ulashtiradi." },
      { question: "Yuridik maslahat bepulmi?", answer: "Ha. IMKON hamkor huquqshunoslari bilan birgalikda nogironligi bo'lgan shaxslarga bepul yuridik maslahat beradi. Maslahat onlayn formatda." },
    ],
  },
  {
    key: 'account',
    label: "Hisob boshqaruvi",
    items: [
      { question: "Parolni qanday tiklash mumkin?", answer: "Kirish sahifasida 'Parolni unutdim' tugmasini bosing. Elektron pochtangizga tiklash havolasi yuboriladi. 15 daqiqa ichida uchga yaqin hovola yuborish mumkin." },
      { question: "Email manzilimni o'zgartira olamanmi?", answer: "Ha. Profil sozlamalarida 'Hisob' → 'Email o'zgartirish' bo'limiga o'ting. Yangi email tasdiqlanishi kerak." },
      { question: "Hisobimni o'chirsam ma'lumotlarim nima bo'ladi?", answer: "Hisob o'chirilganda barcha shaxsiy ma'lumotlaringiz o'chiriladi. Faqat qonun talab qiladigan ma'lumotlar (audit log, moliyaviy tranzaksiyalar) belgilangan muddat saqlanadi." },
      { question: "Ikki faktorli autentifikatsiya bormi?", answer: "Ha, 2FA sozlamalar bo'limida yoqish mumkin. SMS yoki autentifikatsiya ilovasi (Google Authenticator) bilan ishlaydi." },
    ],
  },
  {
    key: 'accessibility_settings',
    label: "Maxsus imkoniyatlar sozlamalari",
    items: [
      { question: "Shrift o'lchamini qanday kattalashtirish mumkin?", answer: "Sahifaning yuqori qismidagi maxsus imkoniyatlar paneli (♿ belgisi) orqali. 100% dan 300% gacha sozlash imkoniyati." },
      { question: "Yuqori kontrast rejimi qanday yoqiladi?", answer: "Maxsus imkoniyatlar panelidan — 4 xil rejim: standart, oq-qora, qora-oq, sariq-qora. Sizga qaysi biri qulay bo'lsa tanlang." },
      { question: "Animatsiyalarni o'chirish mumkinmi?", answer: "Ha. Maxsus imkoniyatlar panelida 'Harakatni kamaytirish' tugmasi bor. Yoqilganda barcha animatsiyalar o'chiriladi." },
      { question: "Ekran o'qish dasturlari bilan ishlayomi?", answer: "Ha! IMKON NVDA, JAWS, VoiceOver va TalkBack bilan to'liq mos. Barcha elementlarda ARIA belgilari mavjud." },
    ],
  },
];

export function FAQPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string>('general');

  const filteredCategories = searchQuery
    ? FAQ_DATA.map(cat => ({
        ...cat,
        items: cat.items.filter(item =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (typeof item.answer === 'string' && item.answer.toLowerCase().includes(searchQuery.toLowerCase()))
        ),
      })).filter(cat => cat.items.length > 0)
    : FAQ_DATA.filter(cat => cat.key === activeTab);

  return (
    <PageLayout
      title="Ko'p so'raladigan savollar"
      description="IMKON platformasi haqida ko'p so'raladigan savollar va javoblar — 7 toifada 50+ savol"
      relatedLinks={[
        { to: '/help', label: "Yordam markazi" },
        { to: '/contact', label: "Bog'lanish" },
        { to: '/legal-aid', label: "Yuridik maslahat" },
      ]}
    >
      <PageHeader
        title="Ko'p so'raladigan savollar (FAQ)"
        subtitle="Platformadan foydalanish, modullar va sozlamalar haqida javoblar"
        gradient="blue"
      >
        <Breadcrumbs items={[{ label: "FAQ" }]} />
      </PageHeader>

      {/* Search */}
      <section className="page-section page-section--bordered" aria-label="FAQ qidirish">
        <div className="page-container page-container--narrow">
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{
              position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
              color: 'var(--page-fg-subtle)', pointerEvents: 'none',
            }} aria-hidden="true" />
            <input
              type="search"
              placeholder="Savolni yozing..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '16px 16px 16px 48px', fontSize: '1rem',
                border: '2px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                background: 'var(--page-bg)', color: 'var(--page-fg)', minHeight: '56px',
              }}
              aria-label="FAQ qidirish"
            />
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      {!searchQuery && (
        <section className="page-section page-section--muted" style={{ paddingBlock: '0' }}>
          <div className="page-container" style={{ overflow: 'auto' }}>
            <div className="page-tabs" role="tablist" aria-label="FAQ toifalari">
              {FAQ_DATA.map(({ key, label }) => (
                <button
                  key={key}
                  className={`page-tab ${activeTab === key ? 'page-tab--active' : ''}`}
                  onClick={() => setActiveTab(key)}
                  role="tab"
                  aria-selected={activeTab === key}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Content */}
      <section className="page-section" aria-labelledby="faq-content-heading">
        <div className="page-container page-container--narrow">
          {searchQuery && (
            <h2 id="faq-content-heading" className="page-section__heading" style={{ fontSize: '1.25rem' }}>
              "{searchQuery}" bo'yicha natijalar ({filteredCategories.reduce((sum, cat) => sum + cat.items.length, 0)})
            </h2>
          )}

          {filteredCategories.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }}>
              <p>Hech narsa topilmadi. Boshqa so'z bilan qidiring yoki <a href="/contact" style={{ color: 'var(--page-primary)' }}>biz bilan bog'laning</a>.</p>
            </div>
          ) : (
            filteredCategories.map((cat) => (
              <div key={cat.key} style={{ marginBottom: '2rem' }}>
                {searchQuery && (
                  <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.0625rem', fontWeight: 700, margin: '0 0 12px', color: 'var(--page-fg)' }}>
                    {cat.label}
                  </h3>
                )}
                <AccordionGroup items={cat.items} allowMultiple />
              </div>
            ))
          )}
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/faq" />
      </div>
    </PageLayout>
  );
}
