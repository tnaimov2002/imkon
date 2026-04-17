import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { Accessibility, Hand, Mic, Monitor, Eye, Type, Keyboard, Settings, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: Mic, title: "Ovoz boshqaruvi", desc: "Barcha asosiy funksiyalar ovoz buyrug'i orqali boshqariladi — tugma bosish kerak emas", color: '#6d28d9' },
  { icon: Hand, title: "Imo-ishora tarjimasi", desc: "O'zbek imo-ishora tilida video qo'llanmalar va real-vaqt tarjima", color: '#6d28d9' },
  { icon: Eye, title: "Yuqori kontrast", desc: "4 xil kontrast rejimi — har bir ko'rish muammosi uchun optimal ranglar", color: '#6d28d9' },
  { icon: Type, title: "Sodda til", desc: "Barcha kontent oddiy va tushunarli tilda yozilgan — murakkab terminlardan bepul", color: '#6d28d9' },
  { icon: Keyboard, title: "Klaviatura navigatsiya", desc: "Barcha funksiyalar faqat klaviatura bilan to'liq ishlatilishi mumkin", color: '#6d28d9' },
  { icon: Monitor, title: "Ekran o'qish", desc: "NVDA, JAWS, VoiceOver, TalkBack — barcha asosiy ekran o'qish dasturlari bilan mos", color: '#6d28d9' },
];

const CONTRAST_MODES = [
  { name: "Standart", bg: '#ffffff', fg: '#0a0a0a', desc: "Kundalik foydalanish uchun" },
  { name: "Oq-qora", bg: '#ffffff', fg: '#000000', desc: "Maksimal aniqlik" },
  { name: "Qora-oq", bg: '#000000', fg: '#ffffff', desc: "Qorong'uda qulay" },
  { name: "Sariq-qora", bg: '#000000', fg: '#ffff00', desc: "Kam ko'ruvchilar uchun" },
];

const FAQ = [
  { question: "Maxsus imkoniyatlar paneli qayerda?", answer: "Har bir sahifaning yuqori qismida ♿ belgisi bor. Uni bosib yoki Alt+A tugmasini bosib panelni ochishingiz mumkin." },
  { question: "Shrift o'lchamini qanday kattalashtirish mumkin?", answer: "Maxsus imkoniyatlar panelida slayder bor — 100% dan 300% gacha. Yoki Ctrl+'+' tugmasi bilan." },
  { question: "Ovoz boshqaruvi qanday ishlaydi?", answer: "Brauzer orqali: mikrofonni yoqing va buyruqlarni ayting. Masalan: 'navigatsiya oching', 'keyingi maydonga o'ting'. Hozirda o'zbek va rus tillarida." },
  { question: "Imo-ishora tarjimasi hamma sahifalarda bormi?", answer: "Asosiy qo'llanma va ta'lim videolari uchun bor. Yangi videolar har hafta qo'shilmoqda." },
];

export function AccessibilityModulePage() {
  return (
    <PageLayout
      title="Maxsus imkoniyatlar"
      description="IMKON Maxsus imkoniyatlar moduli — dasturni har bir foydalanuvchiga moslashtirish imkoniyatlari"
      relatedLinks={[
        { to: '/legal/accessibility-statement', label: "Accessibility bayonnomasi" },
        { to: '/help', label: "Yordam markazi" },
        { to: '/modules/education', label: "IMKON Ta'lim" },
      ]}
    >
      <PageHeader title="Maxsus imkoniyatlar" subtitle="Dastur HAR BIR foydalanuvchiga moslashadi — ovoz, imo-ishora, kontrast, shrift va klaviatura" gradient="purple">
        <Breadcrumbs items={[{ label: "Modullar", to: "/modules/education" }, { label: "Maxsus imkoniyatlar" }]} />
      </PageHeader>

      {/* Compliance badges */}
      <section className="page-section page-section--muted" aria-label="Standartlar">
        <div className="page-container">
          <div className="page-stats-row">
            <div className="page-stat"><span className="page-stat__value">WCAG 2.2</span><span className="page-stat__label">AAA Maqsad</span></div>
            <div className="page-stat"><span className="page-stat__value">100%</span><span className="page-stat__label">Klaviatura</span></div>
            <div className="page-stat"><span className="page-stat__value">8+</span><span className="page-stat__label">AT moslik</span></div>
            <div className="page-stat"><span className="page-stat__value">4</span><span className="page-stat__label">Kontrast rejimi</span></div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="page-section" aria-labelledby="features-heading">
        <div className="page-container">
          <h2 id="features-heading" className="page-section__heading">Barcha imkoniyatlar</h2>
          <div className="page-feature-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: '#f5f3ff' }}><Icon size={22} style={{ color: '#6d28d9' }} aria-hidden="true" /></div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live contrast demo */}
      <section className="page-section page-section--muted" aria-labelledby="contrast-heading">
        <div className="page-container">
          <h2 id="contrast-heading" className="page-section__heading">Kontrast rejimlari</h2>
          <p className="page-section__sub">4 xil rejim — qurilma sozlamalaringizga qarab avtomatik yoki qo'lda tanlanadi</p>
          <div className="page-feature-grid page-feature-grid--4col">
            {CONTRAST_MODES.map(({ name, bg, fg, desc }) => (
              <div key={name} style={{
                padding: '24px', borderRadius: 'var(--page-radius)', border: '1px solid var(--page-border)',
                background: bg, color: fg, textAlign: 'center',
              }}>
                <p style={{ fontFamily: 'var(--page-font-heading)', fontWeight: 700, fontSize: '1.125rem', margin: '0 0 4px' }}>{name}</p>
                <p style={{ fontSize: '1rem', margin: '0 0 8px' }}>Aa Bb Cc 123</p>
                <p style={{ fontSize: '0.8125rem', opacity: 0.8, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Font scale demo */}
      <section className="page-section" aria-labelledby="font-heading">
        <div className="page-container page-container--narrow">
          <h2 id="font-heading" className="page-section__heading">Shrift o'lchami sozlash</h2>
          <p className="page-section__sub">100% dan 300% gacha — istagan o'lchamni tanlang</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '1.5rem' }}>
            {[
              { scale: '100%', size: '18px' },
              { scale: '150%', size: '27px' },
              { scale: '200%', size: '36px' },
              { scale: '300%', size: '54px' },
            ].map(({ scale, size }) => (
              <div key={scale} style={{
                padding: '16px 20px', background: 'var(--page-bg-muted)',
                border: '1px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                display: 'flex', alignItems: 'center', gap: '16px',
              }}>
                <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--page-primary)', minWidth: '48px' }}>{scale}</span>
                <span style={{ fontSize: size, lineHeight: 1.3, color: 'var(--page-fg)' }}>IMKON</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keyboard shortcuts */}
      <section className="page-section page-section--muted" aria-labelledby="keyboard-heading">
        <div className="page-container page-container--narrow">
          <h2 id="keyboard-heading" className="page-section__heading">Klaviatura yorliqlari</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { key: 'Tab', desc: "Keyingi elementga o'tish" },
              { key: 'Shift + Tab', desc: "Oldingi elementga qaytish" },
              { key: 'Enter / Space', desc: "Tugma yoki havolani bosish" },
              { key: 'Escape', desc: "Modal yoki menyuni yopish" },
              { key: 'Alt + A', desc: "Maxsus imkoniyatlar panelini ochish" },
              { key: 'Alt + S', desc: "Asosiy kontentga o'tish (skip link)" },
              { key: 'Arrow keys', desc: "Menyu va tablar ichida harakatlanish" },
            ].map(({ key, desc }) => (
              <div key={key} style={{
                padding: '12px 16px', background: 'var(--page-bg)', border: '1px solid var(--page-border)',
                borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '16px',
              }}>
                <kbd style={{
                  background: 'var(--page-bg-accent)', padding: '4px 10px', borderRadius: '6px',
                  fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8125rem',
                  color: 'var(--page-fg)', border: '1px solid var(--page-border)',
                  minWidth: '120px', textAlign: 'center',
                }}>{key}</kbd>
                <span style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)' }}>{desc}</span>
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
          <h2 className="page-section__heading">Platformani sinab ko'ring</h2>
          <p className="page-section__sub" style={{ margin: '0 auto 24px' }}>Maxsus imkoniyatlar sizning qulayligingiz uchun yaratilgan</p>
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">Bepul boshlash <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}><FeedbackWidget pagePath="/modules/accessibility" /></div>
    </PageLayout>
  );
}
