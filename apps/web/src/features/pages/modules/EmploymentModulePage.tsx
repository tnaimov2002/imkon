import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { Building2, Search, FileText, Bot, Monitor, Target, Shield, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: Bot, title: "AI ish moslashtirish", desc: "Ko'nikmalaringiz va imkoniyatlaringiz asosida mos vakansiyalarni topadi" },
  { icon: FileText, title: "AI CV yaratish", desc: "Professional CV ni bir necha daqiqada yarating — AI formatlaydi va takomillashtiradi" },
  { icon: Monitor, title: "Remote ish ustuvor", desc: "Uydan ishlash imkoniyati — nogironligi bo'lgan shaxslar uchun eng qulay format" },
  { icon: Target, title: "Intervyu tayyorlash", desc: "AI bilan mashqiy suhbat — savollarga javob berish va tezkor fikr olish" },
  { icon: Shield, title: "Tekshirilgan ish beruvchilar", desc: "Faqat nogironlarni qabul qilishga tayyor va qonuniy ro'yxatdan o'tgan tashkilotlar" },
  { icon: Award, title: "Soliq imtiyozlari", desc: "Ish beruvchilar uchun qonun asosida berilgan soliq imtiyozlari haqida to'liq ma'lumot" },
];

const INDUSTRIES = [
  { name: "IT va dasturlash", jobs: "15+", growth: "↑ 45%", desc: "Remote frontend, backend, QA, dizayn" },
  { name: "Moliya va buxgalteriya", jobs: "8", growth: "↑ 20%", desc: "Online buxgalteriya, audit, soliq maslahat" },
  { name: "Ta'lim va o'qitish", jobs: "10", growth: "↑ 30%", desc: "Online tutor, kontent muallifi, tarjimon" },
  { name: "Mijozlarga xizmat", jobs: "12", growth: "↑ 25%", desc: "Call center, chat support, texnik yordam" },
  { name: "Ijodiy soha", jobs: "6", growth: "↑ 35%", desc: "Grafik dizayn, kopyrayting, SMM" },
  { name: "Ishlab chiqarish", jobs: "5", growth: "↑ 10%", desc: "Sifat nazorati, logistika, omborxona" },
];

const FAQ = [
  { question: "Ish izlash qanday ishlaydi?", answer: "Profilingiz asosida AI mos vakansiyalarni topadi. Siz filtrlashingiz mumkin: soha, joylashuv, remote/ofis, ish vaqti." },
  { question: "CV ni AI yaratib berishi mumkinmi?", answer: "Ha! Profilga kiritilgan ma'lumotlaringiz asosida AI professional CV tuzadi. PDF formatda yuklab olishingiz mumkin." },
  { question: "Ish beruvchilar tekshiriladimi?", answer: "Ha. Barcha ish beruvchilar IMKON tomonidan tekshiriladi. Faqat nogironlarni qabul qilishga tayyor tashkilotlar bilan ishlaymiz." },
  { question: "Ish beruvchi sifatida qo'shilsam bo'ladimi?", answer: "Albatta! Hamkorlik sahifasidan ariza topshiring. Ish beruvchi sifatida vakansiya joylashtirish bepul." },
];

export function EmploymentModulePage() {
  return (
    <PageLayout
      title="IMKON Ish"
      description="IMKON Ish — AI yordamida mos ish topish, CV yaratish va intervyuga tayyorlanish"
      relatedLinks={[
        { to: '/modules/education', label: "IMKON Ta'lim" },
        { to: '/modules/health', label: "IMKON Salomatlik" },
        { to: '/careers', label: "IMKON da ishlash" },
      ]}
    >
      <PageHeader title="IMKON Ish" subtitle="Sizga mos ish joyini AI yordamida toping — remote ustuvor, soliq imtiyozlari bilan" gradient="green">
        <Breadcrumbs items={[{ label: "Modullar", to: "/modules/education" }, { label: "Ish" }]} />
      </PageHeader>

      <section className="page-section page-section--muted" aria-label="Statistika">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat"><span className="page-stat__value">50+</span><span className="page-stat__label">Vakansiyalar</span></div>
            <div className="page-stat"><span className="page-stat__value">70%</span><span className="page-stat__label">Remote ish</span></div>
            <div className="page-stat"><span className="page-stat__value">30+</span><span className="page-stat__label">Ish beruvchilar</span></div>
            <div className="page-stat"><span className="page-stat__value">AI</span><span className="page-stat__label">CV yaratish</span></div>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="features-heading">
        <div className="page-container">
          <h2 id="features-heading" className="page-section__heading">Asosiy imkoniyatlar</h2>
          <div className="page-feature-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: '#ecfdf5' }}><Icon size={22} style={{ color: '#047857' }} aria-hidden="true" /></div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section--muted" aria-labelledby="industries-heading">
        <div className="page-container">
          <h2 id="industries-heading" className="page-section__heading">Soha bo'yicha vakansiyalar</h2>
          <div className="page-feature-grid">
            {INDUSTRIES.map(({ name, jobs, growth, desc }) => (
              <div key={name} className="page-feature-card">
                <h3 className="page-feature-card__title">{name}</h3>
                <p className="page-feature-card__desc">{desc}</p>
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '0.8125rem' }}>
                  <span style={{ color: '#047857', fontWeight: 600 }}>{jobs} vakansiya</span>
                  <span style={{ color: '#059669' }}>{growth}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section page-section" aria-labelledby="faq-heading">
        <div className="page-container page-container--narrow">
          <h2 id="faq-heading" className="page-section__heading">Ko'p so'raladigan savollar</h2>
          <AccordionGroup items={FAQ} />
        </div>
      </section>

      <section className="page-section page-section--muted" style={{ textAlign: 'center' }}>
        <div className="page-container">
          <h2 className="page-section__heading">Ish izlashni bugun boshlang</h2>
          <p className="page-section__sub" style={{ margin: '0 auto 24px' }}>AI sizga mos vakansiyalarni topadi</p>
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">Bepul boshlash <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}><FeedbackWidget pagePath="/modules/employment" /></div>
    </PageLayout>
  );
}
