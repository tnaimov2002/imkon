import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons } from '../_shared';
import { Heart, Users, Globe, Target, Shield, Lightbulb, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const TIMELINE = [
  { year: '2024', title: "G'oya tug'ilishi", desc: "Buxoroda bir guruh dasturchilar va huquqshunos nogironligi bo'lgan yaqinlari uchun platforma yaratish g'oyasini ilgari surdi" },
  { year: '2024 Q3', title: "Tadqiqot", desc: "O'zbekistondagi 2.5 million nogironligi bo'lgan shaxslar ehtiyojlari o'rganildi" },
  { year: '2025 Q1', title: "MVP ishga tushirildi", desc: "Ta'lim va Ish modullari birinchi foydalanuvchilarga taqdim etildi" },
  { year: '2025 Q3', title: "AI integratsiyasi", desc: "Sun'iy intellekt yordamchisi qo'shildi — kurs tavsiyalari va VITEK tahlili" },
  { year: '2026 Q1', title: "To'liq platforma", desc: "5 ta modul, 4 tilda, WCAG 2.2 AAA standarti bilan ishga tushirildi" },
  { year: '2026+', title: "Kengayish", desc: "Markaziy Osiyo bo'ylab kengayish va mobil ilova ishlab chiqish" },
];

const TEAM = [
  { name: "Jasur Ergashev", role: "Asoschi & CEO", bio: "IT sohasida 10 yillik tajriba, nogironligi bo'lgan shaxslar huquqlarini himoya qiluvchi", color: '#1e40af' },
  { name: "Madina Karimova", role: "CTO", bio: "React va AI bo'yicha mutaxassis, avval IT Park da ishlagan", color: '#047857' },
  { name: "Sardor Alimov", role: "Accessibility Lead", bio: "Ko'rish nogironligi bo'lgan, WCAG eksperti, NVDA contributor", color: '#6d28d9' },
  { name: "Nodira Tursunova", role: "UX Researcher", bio: "Inklyuziv dizayn bo'yicha PhD, 50 dan ortiq UX tadqiqot o'tkazgan", color: '#be123c' },
  { name: "Bekzod Raxmatov", role: "Backend Engineer", bio: "Supabase va PostgreSQL bo'yicha ekspert, 8 yillik tajriba", color: '#b45309' },
  { name: "Aziza Mamadalieva", role: "Content Lead", bio: "Sodda til va maxsus imkoniyatlar kontent mutaxassisi", color: '#059669' },
  { name: "Olim Xasanov", role: "AI Engineer", bio: "NLP va til modellari bo'yicha tadqiqotchi, o'zbek tilini AI ga moslashtirish", color: '#7c3aed' },
  { name: "Dilnoza Ergasheva", role: "Community Manager", bio: "Nogironligi bo'lgan shaxslar hamjamiyatlarini rivojlantirish bo'yicha 5 yillik tajriba", color: '#e11d48' },
];

const CORE_VALUES = [
  { icon: Heart, title: "Inklyuzivlik", desc: "Har bir inson qadrlaydi. Platformamiz har bir foydalanuvchi uchun qulay bo'lishi kerak." },
  { icon: Shield, title: "Maxfiylik", desc: "Ma'lumotlar xavfsizligi bizning eng muhim qadriyatimiz. AES-256 shifrlash va RLS himoya." },
  { icon: Globe, title: "Ommaviylik", desc: "Bepul platforma — barcha uchun ochiq, davlat tomonidan qo'llab-quvvatlanadi." },
  { icon: Target, title: "Aniqlik", desc: "AI tavsiyalari foydalanuvchining real ehtiyojlariga asoslanadi, shablonli emas." },
  { icon: Lightbulb, title: "Innovatsiya", desc: "Zamonaviy texnologiyalardan ijtimoiy muammolarni hal qilish uchun foydalanamiz." },
  { icon: Sparkles, title: "Shaffoflik", desc: "Barcha moliyaviy operatsiyalar, qarorlar va natijalar ochiq va hisobdor." },
];

export function AboutPage() {
  return (
    <PageLayout
      title="Biz haqimizda"
      description="IMKON — O'zbekistondagi nogironligi bo'lgan shaxslar uchun teng imkoniyatlar yaratuvchi ijtimoiy texnologik platforma"
      relatedLinks={[
        { to: '/partnership', label: "Hamkorlik" },
        { to: '/careers', label: "Karyera" },
        { to: '/contact', label: "Bog'lanish" },
      ]}
    >
      <PageHeader
        title="Biz haqimizda"
        subtitle="O'zbekistondagi nogironligi bo'lgan har bir inson uchun teng imkoniyatlar yaratishga bag'ishlangan texnologik platforma"
        gradient="blue"
      >
        <Breadcrumbs items={[
          { label: "Tashkilot", to: "/about" },
          { label: "Biz haqimizda" },
        ]} />
      </PageHeader>

      {/* Mission & Vision */}
      <section className="page-section" aria-labelledby="mission-heading">
        <div className="page-container page-container--narrow">
          <h2 id="mission-heading" className="page-section__heading">Missiya va vizyon</h2>
          <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: '1fr' }}>
            <div className="page-legal-summary" style={{ borderLeftColor: '#1e40af' }}>
              <p className="page-legal-summary__title">Missiyamiz</p>
              <p className="page-legal-summary__text">
                O'zbekistondagi 2.5 milliondan ortiq nogironligi bo'lgan shaxslarga ta'lim, ish,
                salomatlik va ijtimoiy xizmatlarga teng kirish imkoniyatini zamonaviy texnologiya
                va sun'iy intellekt asosida ta'minlash.
              </p>
            </div>
            <div className="page-legal-summary" style={{ borderLeftColor: '#047857' }}>
              <p className="page-legal-summary__title">Vizyonimiz</p>
              <p className="page-legal-summary__text">
                Har bir inson — qobiliyatidan, jismoniy holatidan yoki joylashuvidan qat'i nazar —
                o'z salohiyatini to'liq ro'yobga chiqarishi mumkin bo'lgan jamiyat yaratish.
                2030 yilga kelib IMKON Markaziy Osiyodagi eng katta inklyuziv platforma bo'lishini maqsad qilgan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="page-section page-section--muted" aria-label="Ta'sir ko'rsatkichlari">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat">
              <span className="page-stat__value">2.5M+</span>
              <span className="page-stat__label">Potensial foydalanuvchilar</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">5</span>
              <span className="page-stat__label">Integrallashgan modul</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">4</span>
              <span className="page-stat__label">Til qo'llab-quvvatlashi</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">100%</span>
              <span className="page-stat__label">Bepul platforma</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="page-section" aria-labelledby="values-heading">
        <div className="page-container">
          <h2 id="values-heading" className="page-section__heading">Qadriyatlarimiz</h2>
          <div className="page-feature-grid">
            {CORE_VALUES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: 'var(--page-bg-accent)' }}>
                  <Icon size={22} style={{ color: 'var(--page-primary)' }} aria-hidden="true" />
                </div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Origin Story */}
      <section className="page-section page-section--muted" aria-labelledby="story-heading">
        <div className="page-container page-container--narrow">
          <h2 id="story-heading" className="page-section__heading">Qanday boshlandi</h2>
          <p className="page-section__sub">
            2024-yilda Buxoro shahridagi bir guruh dasturchilar o'z yaqinlari — nogironligi bo'lgan
            insonlar uchun ta'lim va ish izlash qanchalik qiyin ekanligini his qildi. Mavjud tizimlar
            ular uchun mos emas edi: veb-saytlar ekran o'qish dasturlari bilan ishlamasdi, ariza
            berish uchun jismonan borish kerak edi, ma'lumotlar bittadan qidirish kerak edi.
          </p>
          <p style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)', lineHeight: 1.7 }}>
            Shunday qilib, IMKON tug'ildi — barcha xizmatlarni birlashtirgan, har bir foydalanuvchiga
            moslashadigan, sun'iy intellekt bilan kuchaytirilgan yagona platforma g'oyasi.
            Nom ham tasodifiy emas: "IMKON" o'zbek tilida "imkoniyat" demak — va bu aynan biz
            yaratmoqchi bo'lgan narsadir.
          </p>
        </div>
      </section>

      {/* Timeline */}
      <section className="page-section" aria-labelledby="timeline-heading">
        <div className="page-container page-container--narrow">
          <h2 id="timeline-heading" className="page-section__heading">Rivojlanish bosqichlari</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {TIMELINE.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '20px', paddingBottom: '32px', position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '40px' }}>
                  <div style={{
                    width: '12px', height: '12px', borderRadius: '50%',
                    background: 'var(--page-primary)', flexShrink: 0,
                  }} />
                  {idx < TIMELINE.length - 1 && (
                    <div style={{ width: '2px', flex: 1, background: 'var(--page-border)', marginTop: '4px' }} />
                  )}
                </div>
                <div style={{ paddingBottom: '8px' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--page-primary)' }}>{item.year}</span>
                  <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1.0625rem', fontWeight: 700, margin: '4px 0 6px', color: 'var(--page-fg)' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)', margin: 0, lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="page-section page-section--muted" aria-labelledby="team-heading">
        <div className="page-container">
          <h2 id="team-heading" className="page-section__heading">Jamoamiz</h2>
          <p className="page-section__sub">
            Bizning jamoamiz — dasturchilar, dizaynerlar, tadqiqotchilar va jamiyat a'zolaridan iborat.
            Ular orasida nogironligi bo'lgan mutaxassislar ham bor.
          </p>
          <div className="page-team-grid">
            {TEAM.map((member) => (
              <div key={member.name} className="page-team-card">
                <div className="page-team-card__avatar" style={{ background: member.color }} aria-hidden="true">
                  {member.name.charAt(0)}
                </div>
                <h3 className="page-team-card__name">{member.name}</h3>
                <p className="page-team-card__role">{member.role}</p>
                <p className="page-team-card__bio">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join CTA */}
      <section className="page-section" aria-labelledby="join-heading">
        <div className="page-container" style={{ textAlign: 'center' }}>
          <h2 id="join-heading" className="page-section__heading">Bizga qo'shiling</h2>
          <p className="page-section__sub" style={{ marginInline: 'auto' }}>
            IMKON jamoasida ishlash, hamkorlik qilish yoki volontyor bo'lish imkoniyatlari
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
            <Link to="/careers" className="landing-btn landing-btn--primary">
              Karyera <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/partnership" className="landing-btn landing-btn--outline">
              Hamkorlik
            </Link>
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <ShareButtons />
        <div style={{ marginTop: '1rem' }}>
          <FeedbackWidget pagePath="/about" />
        </div>
      </div>
    </PageLayout>
  );
}
