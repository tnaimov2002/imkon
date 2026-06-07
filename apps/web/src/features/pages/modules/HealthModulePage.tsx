import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { HeartPulse, FileText, Monitor, Pill, Bot, Stethoscope, Phone, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: FileText, title: "VITEK tahlili", desc: "VITEK hujjatingizni yuklang — AI sizga tegishli imtiyozlar va huquqlarni ko'rsatadi" },
  { icon: Monitor, title: "Telemeditsina", desc: "Uydan chiqmasdan litsenziyali shifokor bilan video qo'ng'iroq orqali maslahat oling" },
  { icon: Pill, title: "Dori imtiyozlari", desc: "Nogironlik guruhi asosida bepul yoki chegirmali dorilar ro'yxatini ko'ring" },
  { icon: Bot, title: "AI tahlil", desc: "Tibbiy hujjatlarni AI o'qib, tushunarli tilda izohlab beradi" },
  { icon: Stethoscope, title: "Davolanish rejasi", desc: "Bosqichma-bosqich reabilitatsiya va davolanish tavsiyalari" },
  { icon: HeartPulse, title: "Protez va yordamchi vositalar", desc: "Bepul protez va yordamchi texnologiyalar uchun ariza" },
];

const FAQ = [
  { question: "VITEK nima?", answer: "VITEK — Vrachebnaya Trudovaya Ekspertnaya Komissiya. Bu shifokorlar komissiyasi sizning nogironlik darajangizni aniqlaydi va tegishli guruhi belgilaydi (I, II yoki III guruh)." },
  { question: "AI tibbiy tashxis qo'yadimi?", answer: "YO'Q. AI faqat dastlabki tahlil va ma'lumot beradi. Tashxis faqat litsenziyali shifokor tomonidan qo'yiladi. AI maslahat xarakteridagi ma'lumot beradi." },
  { question: "Telemeditsina qanday ishlaydi?", answer: "Navbatga yozilasiz, belgilangan vaqtda video qo'ng'iroq orqali shifokor bilan suhbat o'tkazasiz. Ko'rish yoki eshitish muammolari bo'lsa — matnli chat yoki imo-ishora tarjimoni bog'lanadi." },
  { question: "Qaysi dorilar bepul?", answer: "Nogironlik guruhi va tashxisga qarab ro'yxat farq qiladi. Salomatlik moduli ichida 'Imtiyozlar' bo'limida to'liq ro'yxat mavjud." },
];

export function HealthModulePage() {
  return (
    <PageLayout
      title="IMKON Salomatlik"
      description="IMKON Salomatlik — VITEK tahlili, telemeditsina va dori imtiyozlari haqida batafsil ma'lumot"
      relatedLinks={[
        { to: '/modules/education', label: "IMKON Ta'lim" },
        { to: '/modules/social', label: "Ijtimoiy yordam" },
        { to: '/legal-aid', label: "Yuridik maslahat" },
      ]}
    >
      <PageHeader title="IMKON Salomatlik" subtitle="VITEK hujjatingizni AI tahlili, telemeditsina va dori imtiyozlari — barchasi bir joyda" gradient="red">
        <Breadcrumbs items={[{ label: "Modullar", to: "/modules/education" }, { label: "Salomatlik" }]} />
      </PageHeader>

      {/* Medical disclaimer */}
      <section className="page-section page-section--bordered">
        <div className="page-container page-container--narrow">
          <div className="page-disclaimer page-disclaimer--danger">
            <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
            <div>
              <strong>MUHIM TIBBIY OGOHLANTIRISH:</strong> IMKON Salomatlik moduli tibbiy maslahat bermaydi.
              AI tahlillari dastlabki xarakterda bo'lib, litsenziyali shifokor maslahatini hech qachon almashtirmaydi.
              <div style={{ marginTop: '8px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <a href="tel:103" style={{ color: 'inherit', fontWeight: 700 }}><Phone size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> 103 — Tez yordam</a>
                <a href="tel:1187" style={{ color: 'inherit', fontWeight: 700 }}><Phone size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> 1187 — Ruhiy sog'liq</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section page-section--muted" aria-label="Statistika">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat"><span className="page-stat__value">AI</span><span className="page-stat__label">VITEK tahlili</span></div>
            <div className="page-stat"><span className="page-stat__value">24/7</span><span className="page-stat__label">Telemeditsina</span></div>
            <div className="page-stat"><span className="page-stat__value">100+</span><span className="page-stat__label">Bepul dorilar</span></div>
            <div className="page-stat"><span className="page-stat__value">AES-256</span><span className="page-stat__label">Ma'lumot shifrlash</span></div>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="features-heading">
        <div className="page-container">
          <h2 id="features-heading" className="page-section__heading">Asosiy imkoniyatlar</h2>
          <div className="page-feature-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: '#fff1f2' }}><Icon size={22} style={{ color: '#be123c' }} aria-hidden="true" /></div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How VITEK analysis works */}
      <section className="page-section page-section--muted" aria-labelledby="vitek-heading">
        <div className="page-container">
          <h2 id="vitek-heading" className="page-section__heading">VITEK tahlili qanday ishlaydi?</h2>
          <div className="page-steps">
            {[
              { num: '1', title: "Hujjatni yuklang", desc: "VITEK hujjatingizni rasmga oling yoki skaner qiling va yuklang" },
              { num: '2', title: "AI o'qiydi", desc: "AI hujjatni o'qib, nogironlik guruhingiz va tashxisingizni aniqlaydi" },
              { num: '3', title: "Imtiyozlar ko'rsatiladi", desc: "Sizga tegishli barcha huquq, imtiyoz va xizmatlar ro'yxati chiqadi" },
              { num: '4', title: "Harakat rejasi", desc: "Qaysi arizalarni topshirish, qaysi shifokorga borish — bosqichma-bosqich" },
            ].map(({ num, title, desc }) => (
              <div key={num} className="page-step">
                <div className="page-step__number" style={{ background: '#be123c' }}>{num}</div>
                <h3 className="page-step__title">{title}</h3>
                <p className="page-step__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="faq-heading">
        <div className="page-container page-container--narrow">
          <h2 id="faq-heading" className="page-section__heading">Ko'p so'raladigan savollar</h2>
          <AccordionGroup items={FAQ} />
        </div>
      </section>

      <section className="page-section page-section--muted" style={{ textAlign: 'center' }}>
        <div className="page-container">
          <h2 className="page-section__heading">Salomatlik xizmatlari bilan tanishing</h2>
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">Bepul boshlash <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}><FeedbackWidget pagePath="/modules/health" /></div>
    </PageLayout>
  );
}
