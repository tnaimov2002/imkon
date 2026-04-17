import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { GraduationCap, BookOpen, Award, Bot, Languages, Monitor, Users, CheckCircle, ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const COURSE_CATEGORIES = [
  { name: "Dasturlash va IT", count: 12, desc: "Python, JavaScript, Web dizayn, Ma'lumotlar tahlili" },
  { name: "Kasbiy ko'nikmalar", count: 8, desc: "Lyrikasiya, buxgalteriya, marketing, mijozlarga xizmat" },
  { name: "Til o'rganish", count: 6, desc: "Ingliz, rus, koreys, turk tillari" },
  { name: "Tadbirkorlik", count: 5, desc: "Biznes reja, moliya, onlayn savdo, freelancing" },
  { name: "SAN'AT va hunarmandchilik", count: 4, desc: "Grafik dizayn, foto, tikuvchilik, keramika" },
  { name: "Raqamli savodxonlik", count: 5, desc: "Kompyuter asoslari, internet xavfsizligi, ofis dasturlari" },
];

const FEATURES = [
  { icon: Bot, title: "AI kurs tavsiyasi", desc: "Sun'iy intellekt sizning qiziqishlaringiz, nogironlik turingiz va kasbiy maqsadlaringiz asosida eng mos kurslarni tanlaydi" },
  { icon: Languages, title: "4 tilda o'qish", desc: "Barcha kurslar o'zbek, rus va ingliz tillarida. Imo-ishora tili videolari va audio izohlar mavjud" },
  { icon: Monitor, title: "Moslashtiriladigan interfeys", desc: "Yuqori kontrast, katta shrift, ekran o'qish dasturlari — har bir foydalanuvchiga mos muhit" },
  { icon: Award, title: "Davlat sertifikatlari", desc: "Kursni tugatganda davlat tomonidan tan olinadigan raqamli sertifikat olasiz" },
  { icon: Users, title: "Murabbiy qo'llab-quvvatlash", desc: "Har bir kursda tajribali murabbiy savollaringizga javob beradi" },
  { icon: BookOpen, title: "Amaliy loyihalar", desc: "Nazariy bilimni real loyihalarda qo'llash imkoniyati" },
];

const FAQ = [
  { question: "Kurslar bepulmi?", answer: "Ha, IMKON platformasidagi barcha kurslar to'liq bepul." },
  { question: "Kurslarni qancha vaqtda tugatish kerak?", answer: "Har bir kurs o'z tezligingizda o'tiladi. Oddiy kurs 2-4 hafta, chuqur kurslar 2-3 oy davom etadi." },
  { question: "Internet sekin bo'lsa nima qilaman?", answer: "Video darslarni offline yuklab olish imkoniyati bor. Matnli darslar minimal internet bilan ishlaydi." },
  { question: "Oldingi bilim talab qilinadimi?", answer: "Ko'pchilik kurslar boshlang'ich darajada. Har bir kurs sahifasida talab qilinadigan bilim darajasi ko'rsatilgan." },
];

export function EducationModulePage() {
  return (
    <PageLayout
      title="IMKON Ta'lim"
      description="IMKON Ta'lim — AI tomonidan moslashtirilgan kurslar, kasbiy sertifikatlar va nogironlikka mos ta'lim muhiti"
      relatedLinks={[
        { to: '/modules/employment', label: "IMKON Ish" },
        { to: '/modules/health', label: "IMKON Salomatlik" },
        { to: '/help', label: "Yordam markazi" },
      ]}
    >
      <PageHeader
        title="IMKON Ta'lim"
        subtitle="Sizning qiziqishingizga mos kasb va kurslar — AI tomonidan tanlangan, har bir foydalanuvchiga moslashtirilgan"
        gradient="blue"
      >
        <Breadcrumbs items={[
          { label: "Modullar", to: "/modules/education" },
          { label: "Ta'lim" },
        ]} />
      </PageHeader>

      {/* stats */}
      <section className="page-section page-section--muted" aria-label="Statistika">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat"><span className="page-stat__value">40+</span><span className="page-stat__label">Kurslar soni</span></div>
            <div className="page-stat"><span className="page-stat__value">4</span><span className="page-stat__label">Til</span></div>
            <div className="page-stat"><span className="page-stat__value">100%</span><span className="page-stat__label">Bepul</span></div>
            <div className="page-stat"><span className="page-stat__value">6</span><span className="page-stat__label">Toifa</span></div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page-section" aria-labelledby="how-heading">
        <div className="page-container">
          <h2 id="how-heading" className="page-section__heading">Qanday ishlaydi?</h2>
          <div className="page-steps">
            {[
              { num: '1', title: "Profil yarating", desc: "Qiziqishlaringiz va kasbiy maqsadlaringizni ko'rsating" },
              { num: '2', title: "AI tavsiya beradi", desc: "AI sizga eng mos 3-5 ta kursni taklif qiladi" },
              { num: '3', title: "O'z tezligingizda o'rganing", desc: "Video, matn va amaliy topshiriqlar bilan o'qing" },
              { num: '4', title: "Sertifikat oling", desc: "Kursni tugatganda raqamli sertifikat beriladi" },
            ].map(({ num, title, desc }) => (
              <div key={num} className="page-step">
                <div className="page-step__number" style={{ background: '#1e40af' }}>{num}</div>
                <h3 className="page-step__title">{title}</h3>
                <p className="page-step__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="page-section page-section--muted" aria-labelledby="features-heading">
        <div className="page-container">
          <h2 id="features-heading" className="page-section__heading">Asosiy imkoniyatlar</h2>
          <div className="page-feature-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: '#eef2ff' }}><Icon size={22} style={{ color: '#1e40af' }} aria-hidden="true" /></div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Course categories */}
      <section className="page-section" aria-labelledby="categories-heading">
        <div className="page-container">
          <h2 id="categories-heading" className="page-section__heading">Kurs toifalari</h2>
          <div className="page-feature-grid">
            {COURSE_CATEGORIES.map(({ name, count, desc }) => (
              <div key={name} className="page-feature-card">
                <h3 className="page-feature-card__title">{name}</h3>
                <p className="page-feature-card__desc">{desc}</p>
                <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#1e40af', fontWeight: 600 }}>{count} ta kurs</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="page-section page-section--muted" aria-labelledby="faq-heading">
        <div className="page-container page-container--narrow">
          <h2 id="faq-heading" className="page-section__heading">Ko'p so'raladigan savollar</h2>
          <AccordionGroup items={FAQ} />
        </div>
      </section>

      {/* CTA */}
      <section className="page-section" style={{ textAlign: 'center' }}>
        <div className="page-container">
          <h2 className="page-section__heading">O'rganishni bugun boshlang</h2>
          <p className="page-section__sub" style={{ margin: '0 auto 24px' }}>Bepul ro'yxatdan o'ting va AI sizga mos kurslarni tanlaydi</p>
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">
            Bepul boshlash <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}><FeedbackWidget pagePath="/modules/education" /></div>
    </PageLayout>
  );
}
