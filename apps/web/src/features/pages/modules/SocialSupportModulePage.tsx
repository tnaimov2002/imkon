import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { Users, Heart, Scale, Handshake, Shield, Globe, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const PILLARS = [
  { icon: Users, title: "Volontyorlar", desc: "Yaqin atrofdagi volontyorlarni topish va yordam so'rash — jismoniy yordam, hamrohlik, tarjima va boshqa", color: '#b45309', bg: '#fffbeb' },
  { icon: Heart, title: "Xayriya kampaniyalari", desc: "Shaffof va tekshirilgan xayriya kampaniyalari — har bir so'm uchun hisobot", color: '#be123c', bg: '#fff1f2' },
  { icon: Scale, title: "Yuridik maslahat", desc: "Bepul huquqiy yordam — mehnat huquqi, ijtimoiy ta'minot, vasiylik masalalari", color: '#6d28d9', bg: '#f5f3ff' },
];

const FEATURES = [
  { icon: Handshake, title: "To'g'ridan-to'g'ri bog'lanish", desc: "Volontyor va benefitsiar o'rtasida vositachisiz muloqot" },
  { icon: Shield, title: "Shaffof moliya", desc: "Har bir xayriya kampaniyasi uchun real-vaqt moliyaviy hisobot" },
  { icon: Globe, title: "Hamjamiyat tarmog'i", desc: "Tajriba almashish, bir-birini qo'llab-quvvatlash va mentolik dasturi" },
];

const FAQ = [
  { question: "Volontyor qanday topiladi?", answer: "Profildagi 'Yordam so'rash' tugmasini bosing, yordam turini va vaqtini tanlang. Yaqin atrofdagi volontyorlar sizga taklif yuboradi." },
  { question: "Xayriya kampaniyasi qanday ochiladi?", answer: "Ro'yxatdan o'tgan foydalanuvchi kampaniya ochishi mumkin. IMKON jamoasi kampaniyani tekshiradi (1-3 ish kuni), tasdiqlagandan so'ng mablag' yig'ish boshlanadi." },
  { question: "Yig'ilgan pul qanday sarflanadi?", answer: "Mablag' to'g'ridan-to'g'ri benefitsiarga yetkaziladi. IMKON komissiya olmaydi. Har bir tranzaksiya shaffof va kuzatib borish mumkin." },
  { question: "Men volontyor bo'lsam bo'ladimi?", answer: "Albatta! Ro'yxatdan o'ting, 'Volontyor' profilini tanlang, ko'rsata oladigan yordam turlarini belgilang." },
  { question: "Yuridik maslahat haqiqatan bepulmi?", answer: "Ha. IMKON hamkor advokatlar bilan ishlaydi. Barcha maslahatlar nogironligi bo'lgan shaxslar uchun bepul." },
];

export function SocialSupportModulePage() {
  return (
    <PageLayout
      title="Ijtimoiy qo'llab-quvvatlash"
      description="IMKON Ijtimoiy yordam — volontyorlar, xayriya kampaniyalari va bepul yuridik maslahat"
      relatedLinks={[
        { to: '/modules/education', label: "IMKON Ta'lim" },
        { to: '/modules/health', label: "IMKON Salomatlik" },
        { to: '/legal-aid', label: "Yuridik maslahat" },
      ]}
    >
      <PageHeader title="Ijtimoiy qo'llab-quvvatlash" subtitle="Yordam, hamjamiyat va xayriya — bir joyda. Volontyorlar, shaffof fondlar va bepul yuridik maslahat" gradient="amber">
        <Breadcrumbs items={[{ label: "Modullar", to: "/modules/education" }, { label: "Ijtimoiy yordam" }]} />
      </PageHeader>

      <section className="page-section page-section--muted" aria-label="Statistika">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat"><span className="page-stat__value">100+</span><span className="page-stat__label">Volontyorlar</span></div>
            <div className="page-stat"><span className="page-stat__value">0%</span><span className="page-stat__label">Komissiya</span></div>
            <div className="page-stat"><span className="page-stat__value">Bepul</span><span className="page-stat__label">Yuridik maslahat</span></div>
            <div className="page-stat"><span className="page-stat__value">100%</span><span className="page-stat__label">Shaffoflik</span></div>
          </div>
        </div>
      </section>

      {/* Three pillars */}
      <section className="page-section" aria-labelledby="pillars-heading">
        <div className="page-container">
          <h2 id="pillars-heading" className="page-section__heading">Uchta ustun</h2>
          <div className="page-feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            {PILLARS.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="page-feature-card" style={{ borderTop: `3px solid ${color}` }}>
                <div className="page-feature-card__icon" style={{ background: bg }}><Icon size={24} style={{ color }} aria-hidden="true" /></div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section--muted" aria-labelledby="how-heading">
        <div className="page-container">
          <h2 id="how-heading" className="page-section__heading">Qanday ishlaydi?</h2>
          <div className="page-steps">
            {[
              { num: '1', title: "Ro'yxatdan o'ting", desc: "Foydalanuvchi yoki volontyor sifatida" },
              { num: '2', title: "Ehtiyojingizni bilating", desc: "Yordam turi, vaqt va joyni ko'rsating" },
              { num: '3', title: "Bog'lanish", desc: "Volontyor yoki hamkor siz bilan bog'lanadi" },
              { num: '4', title: "Yordam oling", desc: "Jismoniy, yuridik yoki moliyaviy yordam" },
            ].map(({ num, title, desc }) => (
              <div key={num} className="page-step">
                <div className="page-step__number" style={{ background: '#b45309' }}>{num}</div>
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
          <h2 className="page-section__heading">Hamjamiyatga qo'shiling</h2>
          <p className="page-section__sub" style={{ margin: '0 auto 24px' }}>Yordam oling yoki volontyor bo'ling — birga ko'proq narsaga erishamiz</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">Bepul boshlash <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/legal-aid" className="landing-btn landing-btn--outline landing-btn--lg">Yuridik maslahat</Link>
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}><FeedbackWidget pagePath="/modules/social" /></div>
    </PageLayout>
  );
}
