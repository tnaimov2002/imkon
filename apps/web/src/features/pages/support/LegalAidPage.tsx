import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup } from '../_shared';
import { Scale, FileText, Shield, Users, Home, Briefcase, Heart, GraduationCap, ArrowRight, Phone, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const LEGAL_CATEGORIES = [
  { icon: Shield, title: "Nogironlar huquqlari", desc: "O'zbekiston qonunchiligi bo'yicha nogironligi bo'lgan shaxslarning asosiy huquqlari va kafolatlari", color: '#1e40af' },
  { icon: Briefcase, title: "Ish huquqlari", desc: "Mehnat qonunchiligi, kvota tizimi, soliq imtiyozlari va ishdan bo'shatish himoyasi", color: '#047857' },
  { icon: GraduationCap, title: "Ta'lim huquqlari", desc: "Inklyuziv ta'lim, maxsus maktablar, universitetga kirish imtiyozlari", color: '#6d28d9' },
  { icon: Heart, title: "Salomatlik huquqlari", desc: "Bepul tibbiy xizmatlar, dori imtiyozlari, reabilitatsiya va protezlar", color: '#be123c' },
  { icon: Home, title: "Uy-joy va transport", desc: "Uy-joy subsidiyalari, jamoat transportida imtiyozlar, parking", color: '#b45309' },
  { icon: Users, title: "Ijtimoiy himoya", desc: "Pensiya, nafaqa, ijtimoiy xizmatlar va vasiylik masalalari", color: '#059669' },
];

const LAW_PRIMER = [
  { question: "Nogironligi bo'lgan shaxslar qanday huquqlarga ega?", answer: "O'zbekiston Respublikasining 2008-yil 'Nogironligi bo'lgan shaxslar huquqlari to'g'risida'gi Qonuniga asosan: bepul tibbiy xizmat, ta'lim, ish saqlash, uy-joy, jamoat transporti imtiyozlari, ijtimoiy xizmatlar va qonuniy himoya huquqlariga egasiz." },
  { question: "VITEK nima va uni qanday olish mumkin?", answer: "VITEK — Vrachebnaya Trudovaya Ekspertnaya Komissiya. Bu shifokorlar komissiyasi nogironlik darajangizni aniqlaydi. Viloyat poliklinikasidagi bosh shifokor yo'llanmasi asosida VITEKga yozilasiz. Komissiya tibbiy hujjatlaringiz asosida guruhni belgilaydi (I, II yoki III guruh)." },
  { question: "Ish beruvchi nogironligi bo'lgan ishchini ishdan bo'shata oladimi?", answer: "Faqat qonunda belgilangan hollarda (tashkilot tugatilishi, kadrlar qisqarishi). Bunda nogironligi bo'lgan ishchi ustuvor hisoblanadi. Mehnat kodeksining 100-moddasi asosida qo'shimcha himoya mavjud." },
  { question: "Soliq imtiyozlari qanday?", answer: "Nogironligi bo'lgan shaxslar daromad solig'idan qisman ozod. Ish beruvchilar nogiron kadrlarni ishga yollaganda soliq imtiyozlari oladi (Soliq kodeksining 179-moddasi)." },
  { question: "Vasiy tayinlash qanday amalga oshiriladi?", answer: "Sud qaroriga asosan vasiy tayinlanadi. Vasiy hujjatlar: arizachi pasporti, tibbiy xulosalar, mulkiy holat haqida ma'lumot, turar-joy sharoiti bayonnomasi. Jarayon tuman sudida amalga oshiriladi." },
  { question: "Protez va reabilitatsiya xizmatlari bepulmi?", answer: "Nogironlik guruhi va turiga qarab bepul yoki subsidiyalashtirilgan. I va II guruh uchun protez, kranchik va boshqa yordamchi vositalar bepul. III guruh uchun qisman to'lov bilan. Reabilitatsiya markazlari ro'yxati Salomatlik modulida." },
  { question: "Transport imtiyozlari bormi?", answer: "I va II guruh — shahar jamoat transportida bepul yurish. Shaxsiy avtomobil uchun maxsus parking joylari va tekshiruv markazlarida imtiyozlar. Ko'zi ojiz shaxslar uchun hamroh bilan birga bepul." },
  { question: "Huquqlarim buzilsa nimaga murojaat qilaman?", answer: "1. IMKON yuridik maslahat (bepul, onlayn). 2. Tuman/shahar prokuraturasi. 3. Inson huquqlari bo'yicha Oliy Majlis vakili ofisi. 4. Sud. IMKON har bir bosqichda huquqiy yordam beradi." },
];

const LAWYER_PROFILES = [
  { name: "Muhammadali Abdullaev", specialty: "Mehnat huquqi, Nogironlar huquqlari", experience: "12 yil", color: '#1e40af' },
  { name: "Feruza Xaydarova", specialty: "Oilaviy huquq, Vasiylik masalalari", experience: "8 yil", color: '#be123c' },
  { name: "Sanjar Raximov", specialty: "Ijtimoiy ta'minot huquqi, Pensiya masalalari", experience: "15 yil", color: '#047857' },
  { name: "Gulnora Karimova", specialty: "Ta'lim huquqi, Inklyuziya masalalari", experience: "6 yil", color: '#6d28d9' },
];

export function LegalAidPage() {
  return (
    <PageLayout
      title="Yuridik maslahat"
      description="Nogironligi bo'lgan shaxslar uchun bepul yuridik maslahat va huquqiy ma'lumotlar"
      relatedLinks={[
        { to: '/help', label: "Yordam markazi" },
        { to: '/faq', label: "Ko'p so'raladigan savollar" },
        { to: '/contact', label: "Bog'lanish" },
        { to: '/modules/social', label: "Ijtimoiy yordam moduli" },
      ]}
    >
      <PageHeader
        title="Yuridik maslahat"
        subtitle="Bepul huquqiy yordam — O'zbekiston qonunchiligi bo'yicha nogironlar huquqlarini himoyalash"
        gradient="purple"
      >
        <Breadcrumbs items={[
          { label: "Foydalanuvchilar uchun", to: "/help" },
          { label: "Yuridik maslahat" },
        ]} />
      </PageHeader>

      {/* Emergency numbers */}
      <section className="page-section page-section--bordered" aria-label="Favqulodda raqamlar">
        <div className="page-container page-container--narrow">
          <div className="page-disclaimer">
            <AlertTriangle size={20} className="page-disclaimer__icon" aria-hidden="true" />
            <div>
              <strong>Favqulodda yuridik yordam kerakmi?</strong>
              <br />
              <span style={{ display: 'flex', gap: '16px', marginTop: '4px', flexWrap: 'wrap' }}>
                <a href="tel:1190" style={{ color: 'inherit', fontWeight: 600 }}><Phone size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> 1190 — Ishonch telefoni</a>
                <a href="tel:1197" style={{ color: 'inherit', fontWeight: 600 }}><Phone size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> 1197 — Huquqiy yordam</a>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Issue categories */}
      <section className="page-section" aria-labelledby="categories-heading">
        <div className="page-container">
          <h2 id="categories-heading" className="page-section__heading">Huquqiy masala turlari</h2>
          <p className="page-section__sub">O'zbekiston qonunchiligi bo'yicha nogironligi bo'lgan shaxslarning asosiy huquqiy yo'nalishlari</p>
          <div className="page-feature-grid">
            {LEGAL_CATEGORIES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="page-feature-card">
                <div className="page-feature-card__icon" style={{ background: `${color}15` }}>
                  <Icon size={22} style={{ color }} aria-hidden="true" />
                </div>
                <h3 className="page-feature-card__title">{title}</h3>
                <p className="page-feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Law primer FAQ */}
      <section className="page-section page-section--muted" aria-labelledby="law-heading">
        <div className="page-container page-container--narrow">
          <h2 id="law-heading" className="page-section__heading">Huquqiy savollar va javoblar</h2>
          <p className="page-section__sub">
            O'zbekiston qonunchiligi asosida eng ko'p so'raladigan huquqiy savollar
          </p>
          <AccordionGroup items={LAW_PRIMER} allowMultiple />
        </div>
      </section>

      {/* Lawyer profiles */}
      <section className="page-section" aria-labelledby="lawyers-heading">
        <div className="page-container">
          <h2 id="lawyers-heading" className="page-section__heading">Hamkor huquqshunos lar</h2>
          <p className="page-section__sub">
            Barcha huquqshunos larimiz O'zbekiston advokatlar kollegiyasi a'zolari va bepul maslahat beradi
          </p>
          <div className="page-team-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            {LAWYER_PROFILES.map((lawyer) => (
              <div key={lawyer.name} className="page-team-card" style={{ background: 'var(--page-bg)', border: '1px solid var(--page-border)', borderRadius: 'var(--page-radius)' }}>
                <div className="page-team-card__avatar" style={{ background: lawyer.color }} aria-hidden="true">
                  {lawyer.name.charAt(0)}
                </div>
                <h3 className="page-team-card__name">{lawyer.name}</h3>
                <p className="page-team-card__role" style={{ color: lawyer.color }}>{lawyer.specialty}</p>
                <p className="page-team-card__bio">Tajriba: {lawyer.experience}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to get help */}
      <section className="page-section page-section--muted" aria-labelledby="howto-heading">
        <div className="page-container">
          <h2 id="howto-heading" className="page-section__heading">Bepul maslahat qanday olish mumkin</h2>
          <div className="page-steps">
            {[
              { num: '1', title: "Ro'yxatdan o'ting", desc: "IMKON platformasida hisob oching (bepul)" },
              { num: '2', title: "Masala turini tanlang", desc: "Yuqoridagi toifalardan birini belgilang" },
              { num: '3', title: "Savolingizni yozing", desc: "Muammoni batafsil tasvirlab yozing" },
              { num: '4', title: "Javob oling", desc: "Huquqshunos 3-5 ish kuni ichida javob beradi" },
            ].map(({ num, title, desc }) => (
              <div key={num} className="page-step">
                <div className="page-step__number">{num}</div>
                <h3 className="page-step__title">{title}</h3>
                <p className="page-step__desc">{desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/sign-up" className="landing-btn landing-btn--primary">
              Ro'yxatdan o'tish <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Key laws reference */}
      <section className="page-section" aria-labelledby="laws-heading">
        <div className="page-container page-container--narrow">
          <h2 id="laws-heading" className="page-section__heading">Asosiy qonunlar</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { name: "«Nogironligi bo'lgan shaxslar to'g'risida»gi Qonun", year: "2008-y, 39-son", link: "#" },
              { name: "Mehnat kodeksi — 100-modda (Nogironlarni ish bilan ta'minlash)", year: "1996-y", link: "#" },
              { name: "Soliq kodeksi — 179-modda (Imtiyozlar)", year: "2007-y", link: "#" },
              { name: "«Ta'lim to'g'risida»gi Qonun (Inklyuziv ta'lim)", year: "2020-y", link: "#" },
              { name: "«Shaxsga doir ma'lumotlar to'g'risida»gi Qonun", year: "2019-y", link: "#" },
              { name: "BMT Nogironlar huquqlari to'g'risidagi Konventsiya", year: "O'zbekiston 2009-y ratifikatsiya qilgan", link: "#" },
            ].map((law, idx) => (
              <div key={idx} style={{
                padding: '16px 20px', background: 'var(--page-bg-muted)',
                border: '1px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <Scale size={18} style={{ color: 'var(--page-primary)', flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--page-fg)', margin: 0, fontSize: '0.9375rem' }}>{law.name}</p>
                  <p style={{ color: 'var(--page-fg-subtle)', margin: 0, fontSize: '0.8125rem' }}>{law.year}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/legal-aid" />
      </div>
    </PageLayout>
  );
}
