import { useState } from 'react';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget } from '../_shared';
import { MapPin, Clock, Monitor, Heart, Users, Zap, Coffee, GraduationCap, Accessibility, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const BENEFITS = [
  { icon: Heart, title: "Ijtimoiy ta'sir", desc: "Millionlab to'siqlarni engishga yordam bering" },
  { icon: Monitor, title: "Remote ish", desc: "Uydan ishlash — ko'pchilik pozitsiyalar uchun" },
  { icon: Coffee, title: "Moslashuvchan jadval", desc: "Hayot va ish balansini hurmat qilamiz" },
  { icon: Zap, title: "Zamonaviy texnologiya", desc: "React, TypeScript, Supabase, AI — eng yangi stacklar" },
  { icon: GraduationCap, title: "Professional o'sish", desc: "Konferensiya va kurslar uchun ajratilgan byudjet" },
  { icon: Accessibility, title: "Inklyuziv muhit", desc: "Nogironligi bo'lgan kadrlarni faol qo'llab-quvvatlaymiz" },
];

const JOB_POSTINGS = [
  {
    slug: 'senior-react-developer',
    title: "Senior React Developer",
    department: "Dasturlash",
    location: "Remote / Toshkent",
    type: "To'liq stavka",
    isRemote: true,
    isPwd: true,
    description: "IMKON platformasining frontend qismini rivojlantirish — React 18, TypeScript, WCAG AAA standartlariga to'liq muvofiq komponentlar yaratish.",
    responsibilities: [
      "UI komponentlar kutubxonasini yaratish va kengaytirish",
      "WCAG 2.2 AAA standartlariga to'liq rioya qilish",
      "AI chatbot interfeysini loyihalash va ishlab chiqish",
      "Jamoada code review olib borish",
    ],
    requirements: [
      "React va TypeScript (3+ yil tajriba)",
      "WCAG/WAI-ARIA standartlari bilan ishlash tajribasi",
      "CSS-in-JS yoki Tailwind CSS tajribasi",
      "Git va CI/CD bilan ishlash",
    ],
  },
  {
    slug: 'ai-ml-engineer',
    title: "AI/ML Engineer",
    department: "AI",
    location: "Remote / Toshkent",
    type: "To'liq stavka",
    isRemote: true,
    isPwd: false,
    description: "NLP modellari va AI yordamchini yaratish — o'zbek tilini qayta ishlash, kurs tavsiyalari, VITEK tahlili.",
    responsibilities: [
      "O'zbek tili uchun NLP modellari ishlab chiqish",
      "AI kurs tavsiya algoritmini yaratish",
      "VITEK hujjat tahlil tizimini ishlab chiqish",
      "AI chatbot uchun RAG pipeline qurilishi",
    ],
    requirements: [
      "ML/AI tajribasi (2+ yil)",
      "Python, PyTorch yoki TensorFlow",
      "NLP va LLM texnologiyalari bilan ishlash tajribasi",
    ],
  },
  {
    slug: 'ux-researcher',
    title: "UX Researcher",
    department: "Dizayn",
    location: "Toshkent / Hibrid",
    type: "To'liq stavka",
    isRemote: false,
    isPwd: true,
    description: "Nogironligi bo'lgan foydalanuvchilar bilan UX tadqiqotlar o'tkazish va platformani yaxshilash.",
    responsibilities: [
      "Foydalanuvchilar bilan intervyu va usability test o'tkazish",
      "Nogironlik turlariga qarab persona yaratish",
      "Accessibility audit olib borish",
      "Tadqiqot natijalarini dasturlash jamoasiga taqdim qilish",
    ],
    requirements: [
      "UX tadqiqot tajribasi (2+ yil)",
      "Inklyuziv dizayn tamoyillari bilan tanishliq",
      "O'zbek va rus tillarida muloqot qobiliyati",
    ],
  },
  {
    slug: 'backend-engineer',
    title: "Backend Engineer (Supabase/PostgreSQL)",
    department: "Dasturlash",
    location: "Remote",
    type: "To'liq stavka",
    isRemote: true,
    isPwd: false,
    description: "IMKON backend infratuzilmasini rivojlantirish — Supabase, PostgreSQL, Edge Functions.",
    responsibilities: [
      "Ma'lumotlar bazasi arxitekturasini loyihalash",
      "Row Level Security (RLS) siyosatlarini yozish",
      "Edge Functions yaratish va API dizayn",
      "Ma'lumotlar xavfsizligi va shifrlash tizimini qurish",
    ],
    requirements: [
      "PostgreSQL tajribasi (3+ yil)",
      "Supabase yoki Firebase tajribasi afzal",
      "TypeScript / Deno tajribasi",
      "Xavfsizlik va RLS tushunchasi",
    ],
  },
  {
    slug: 'content-writer-uz',
    title: "Kontent muharriri (O'zbek tili)",
    department: "Kontent",
    location: "Remote",
    type: "Part-time",
    isRemote: true,
    isPwd: true,
    description: "Sodda tilda o'zbek tilidagi kontent yaratish — yordam maqolalari, qo'llanmalar, FAQ.",
    responsibilities: [
      "Sodda tilda maqola va qo'llanmalar yozish",
      "Mavjud kontentni qayta ko'rib chiqish va soddalashtrish",
      "Nogironlik haqidagi adabiyotni o'rganish va kontentga kiritish",
      "4 tilda kontentni muvofiqlashtirish",
    ],
    requirements: [
      "O'zbek tilini mukammal bilish",
      "Yozma kontentni sodda va tushunarli qilish tajribasi",
      "Nogironlik sohasi bilan tanishliq afzal",
    ],
  },
  {
    slug: 'sign-language-interpreter',
    title: "O'zbek imo-ishora tili tarjimoni",
    department: "Accessibility",
    location: "Toshkent / Hibrid",
    type: "Shartnoma asosida",
    isRemote: false,
    isPwd: false,
    description: "Platformadagi video kontent va real-vaqt xizmatlar uchun imo-ishora tili tarjimasi.",
    responsibilities: [
      "O'quv videolari uchun imo-ishora tarjimasi qilish",
      "Live webinarlar va uchrashuvlarda tarjima",
      "Imo-ishora tili lug'ati yaratishda ishtirok etish",
    ],
    requirements: [
      "O'zbek imo-ishora tili sertifikati",
      "Video orqali tarjima tajribasi",
      "Kamerada ishlash tajribasi afzal",
    ],
  },
];

export function CareersPage() {
  const [filter, setFilter] = useState<'all' | 'remote' | 'pwd'>('all');
  const [selectedJob, setSelectedJob] = useState<string | null>(null);

  const filteredJobs = JOB_POSTINGS.filter((job) => {
    if (filter === 'remote') return job.isRemote;
    if (filter === 'pwd') return job.isPwd;
    return true;
  });

  const selected = JOB_POSTINGS.find(j => j.slug === selectedJob);

  return (
    <PageLayout
      title="Karyera"
      description="IMKON jamoasiga qo'shiling — texnologiya orqali ijtimoiy ta'sir ko'rsating"
      relatedLinks={[
        { to: '/about', label: "Biz haqimizda" },
        { to: '/partnership', label: "Hamkorlik" },
        { to: '/contact', label: "Bog'lanish" },
      ]}
    >
      <PageHeader
        title="Karyera"
        subtitle="Texnologiya orqali ijtimoiy ta'sir ko'rsatishni xohlaysizmi? IMKON jamoasiga qo'shiling!"
        gradient="amber"
      >
        <Breadcrumbs items={[
          { label: "Tashkilot", to: "/about" },
          { label: "Karyera" },
        ]} />
      </PageHeader>

      {/* Why IMKON */}
      <section className="page-section" aria-labelledby="why-heading">
        <div className="page-container">
          <h2 id="why-heading" className="page-section__heading">Nima uchun IMKON?</h2>
          <p className="page-section__sub">
            Biz shunchaki dastur yaratmaymiz — insonlarning hayotini o'zgartiramiz
          </p>
          <div className="page-feature-grid">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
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

      {/* Open Positions */}
      <section className="page-section page-section--muted" aria-labelledby="positions-heading">
        <div className="page-container">
          <h2 id="positions-heading" className="page-section__heading">
            Ochiq pozitsiyalar ({filteredJobs.length})
          </h2>

          {/* Filters */}
          <div className="page-tabs" role="tablist" aria-label="Pozitsiya filtrlari">
            {([
              { key: 'all', label: 'Barchasi' },
              { key: 'remote', label: 'Remote ish' },
              { key: 'pwd', label: 'Nogironligi borlar uchun ustuvor' },
            ] as const).map(({ key, label }) => (
              <button
                key={key}
                className={`page-tab ${filter === key ? 'page-tab--active' : ''}`}
                onClick={() => setFilter(key)}
                role="tab"
                aria-selected={filter === key}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Job list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredJobs.map((job) => (
              <button
                key={job.slug}
                className="page-job-card"
                onClick={() => setSelectedJob(selectedJob === job.slug ? null : job.slug)}
                aria-expanded={selectedJob === job.slug}
                style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }}
              >
                <h3 className="page-job-card__title">{job.title}</h3>
                <div className="page-job-card__meta">
                  <span><MapPin size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} /> {job.location}</span>
                  <span><Clock size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} /> {job.type}</span>
                  <span>{job.department}</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {job.isRemote && <span className="page-job-card__tag">🏠 Remote</span>}
                  {job.isPwd && <span className="page-job-card__tag" style={{ background: 'var(--page-primary-light)', color: 'var(--page-primary)' }}>♿ Ustuvor</span>}
                </div>

                {selectedJob === job.slug && (
                  <div style={{ marginTop: '16px', borderTop: '1px solid var(--page-border)', paddingTop: '16px' }} onClick={(e) => e.stopPropagation()}>
                    <p style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)', lineHeight: 1.7 }}>{job.description}</p>

                    <h4 style={{ fontWeight: 700, fontSize: '0.9375rem', margin: '16px 0 8px' }}>Vazifalar:</h4>
                    <ul style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)', paddingLeft: '20px' }}>
                      {job.responsibilities.map((r, i) => <li key={i} style={{ marginBottom: '4px' }}>{r}</li>)}
                    </ul>

                    <h4 style={{ fontWeight: 700, fontSize: '0.9375rem', margin: '16px 0 8px' }}>Talablar:</h4>
                    <ul style={{ fontSize: '0.875rem', color: 'var(--page-fg-muted)', paddingLeft: '20px' }}>
                      {job.requirements.map((r, i) => <li key={i} style={{ marginBottom: '4px' }}>{r}</li>)}
                    </ul>

                    <Link
                      to={`/contact?subject=Karyera ariza: ${job.title}`}
                      className="landing-btn landing-btn--primary"
                      style={{ marginTop: '16px' }}
                    >
                      Ariza topshirish <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Diversity */}
      <section className="page-section" aria-labelledby="diversity-heading">
        <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
          <Users size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 16px' }} aria-hidden="true" />
          <h2 id="diversity-heading" className="page-section__heading">Xilma-xillik va inklyuzivlik</h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--page-fg-muted)', lineHeight: 1.7, maxWidth: '600px', margin: '0 auto' }}>
            IMKON barcha nomzodlarni jins, etnik kelib chiqish, din, yosh, jismoniy holat va
            boshqa xususiyatlardan qat'i nazar teng baholaydi. Nogironligi bo'lgan kadrlar uchun
            maxsus ixtisoslashtirilgan ish muhiti va qo'shimcha qo'llab-quvvatlash taqdim etiladi.
            Agar ariza topshirish jarayonida maxsus moslashtirish kerak bo'lsa — iltimos bizga
            xabar bering.
          </p>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/careers" />
      </div>
    </PageLayout>
  );
}
