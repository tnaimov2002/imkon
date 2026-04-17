import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, ShareButtons } from '../_shared';
import { Download, Mail, Calendar, ExternalLink, FileText, Camera, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const PRESS_RELEASES = [
  { date: "2026-04-10", title: "IMKON platformasi rasmiy ravishda ishga tushirildi", category: "Rasmiy" },
  { date: "2026-03-15", title: "IMKON UNDP O'zbekiston bilan hamkorlik shartnomasi imzoladi", category: "Hamkorlik" },
  { date: "2026-02-20", title: "IMKON WCAG 2.2 AA muvofiqligiga erishdi", category: "Texnik" },
  { date: "2026-01-10", title: "Birinchi 1000 foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi", category: "Natijalar" },
  { date: "2025-11-25", title: "IMKON IT Park O'zbekiston akseleratsiya dasturida qatnashdi", category: "Voqealar" },
  { date: "2025-09-15", title: "IMKON beta versiyasi 5 ta modul bilan sinovga chiqarildi", category: "Texnik" },
];

const MEDIA_COVERAGE = [
  { source: "Kun.uz", title: "Nogironligi bo'lgan shaxslar uchun yangi raqamli platforma", url: "#", date: "2026-04-12" },
  { source: "Daryo.uz", title: "IMKON — Sun'iy intellekt va ijtimoiy ta'sir", url: "#", date: "2026-04-11" },
  { source: "Gazeta.uz", title: "O'zbekistonda inklyuziv texnologiya: IMKON tajribasi", url: "#", date: "2026-03-20" },
  { source: "UzDaily", title: "UNDP and IMKON partner for digital inclusion in Uzbekistan", url: "#", date: "2026-03-18" },
];

export function PressPage() {
  return (
    <PageLayout
      title="Matbuot"
      description="IMKON platformasi haqida matbuot axborotnomalari, media materiallar va bog'lanish"
      relatedLinks={[
        { to: '/about', label: "Biz haqimizda" },
        { to: '/partnership', label: "Hamkorlik" },
        { to: '/contact', label: "Bog'lanish" },
      ]}
    >
      <PageHeader
        title="Matbuot"
        subtitle="Matbuot axborotnomalari, media materiallar va intervyu so'rovlari"
        gradient="gray"
      >
        <Breadcrumbs items={[
          { label: "Tashkilot", to: "/about" },
          { label: "Matbuot" },
        ]} />
      </PageHeader>

      {/* Press kit */}
      <section className="page-section" aria-labelledby="press-kit-heading">
        <div className="page-container">
          <h2 id="press-kit-heading" className="page-section__heading">Press kit</h2>
          <p className="page-section__sub">
            IMKON haqida yozmoqchimisiz? Quyidagi materiallardan foydalanishingiz mumkin
          </p>
          <div className="page-feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <FileText size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">Tashkilot haqida</h3>
              <p className="page-feature-card__desc">Missiya, statistik ma'lumotlar va tarix — bir fayl da</p>
              <button className="landing-btn landing-btn--outline" style={{ marginTop: '12px' }}>
                <Download size={16} aria-hidden="true" /> PDF yuklab olish
              </button>
            </div>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <Camera size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">Logo va media</h3>
              <p className="page-feature-card__desc">Logotip, screenshot va brend qo'llanma</p>
              <button className="landing-btn landing-btn--outline" style={{ marginTop: '12px' }}>
                <Download size={16} aria-hidden="true" /> ZIP yuklab olish
              </button>
            </div>
            <div className="page-feature-card" style={{ textAlign: 'center' }}>
              <Mail size={32} style={{ color: 'var(--page-primary)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="page-feature-card__title">Intervyu so'rovi</h3>
              <p className="page-feature-card__desc">IMKON jamoasi bilan suhbat o'tkazish uchun</p>
              <Link to="/contact?subject=Intervyu so'rovi" className="landing-btn landing-btn--primary" style={{ marginTop: '12px' }}>
                So'rov yuborish <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key facts */}
      <section className="page-section page-section--muted" aria-label="Asosiy ma'lumotlar">
        <div className="page-container">
          <h2 className="page-section__heading">Asosiy fakt va raqamlar</h2>
          <div className="page-stats-row">
            <div className="page-stat">
              <span className="page-stat__value">2.5M+</span>
              <span className="page-stat__label">O'zbekistondagi maqsadli auditoriya</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">5</span>
              <span className="page-stat__label">Integrallashgan modul</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">WCAG AAA</span>
              <span className="page-stat__label">Accessibility standarti</span>
            </div>
            <div className="page-stat">
              <span className="page-stat__value">100%</span>
              <span className="page-stat__label">Bepul</span>
            </div>
          </div>
        </div>
      </section>

      {/* Press releases */}
      <section className="page-section" aria-labelledby="releases-heading">
        <div className="page-container page-container--narrow">
          <h2 id="releases-heading" className="page-section__heading">Matbuot axborotnomalari</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {PRESS_RELEASES.map((release, idx) => (
              <article
                key={idx}
                style={{
                  padding: '20px 24px',
                  background: 'var(--page-bg)',
                  border: '1px solid var(--page-border)',
                  borderRadius: 'var(--page-radius)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8125rem', color: 'var(--page-fg-subtle)' }}>
                  <Calendar size={14} aria-hidden="true" />
                  <time dateTime={release.date}>{release.date}</time>
                  <span className="page-job-card__tag">{release.category}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--page-font-heading)', fontSize: '1rem', fontWeight: 700, color: 'var(--page-fg)', margin: 0 }}>
                  {release.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Media Coverage */}
      <section className="page-section page-section--muted" aria-labelledby="media-heading">
        <div className="page-container page-container--narrow">
          <h2 id="media-heading" className="page-section__heading">Ommaviy axborot vositalarida</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {MEDIA_COVERAGE.map((item, idx) => (
              <a
                key={idx}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '16px 20px',
                  background: 'var(--page-bg)',
                  border: '1px solid var(--page-border)',
                  borderRadius: 'var(--page-radius)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  minHeight: '56px',
                  transition: 'border-color 150ms',
                }}
                className="page-related__link"
              >
                <div>
                  <span style={{ fontWeight: 700, color: 'var(--page-primary)', fontSize: '0.8125rem' }}>{item.source}</span>
                  <span style={{ margin: '0 8px', color: 'var(--page-fg-subtle)' }}>·</span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--page-fg-subtle)' }}>{item.date}</span>
                  <br />
                  <span style={{ fontSize: '0.9375rem', color: 'var(--page-fg)' }}>{item.title}</span>
                </div>
                <ExternalLink size={16} style={{ flexShrink: 0, color: 'var(--page-fg-subtle)' }} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact for press */}
      <section className="page-section" aria-labelledby="press-contact-heading">
        <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
          <h2 id="press-contact-heading" className="page-section__heading">Matbuot uchun aloqa</h2>
          <p style={{ color: 'var(--page-fg-muted)', fontSize: '0.9375rem', lineHeight: 1.7, marginBottom: '16px' }}>
            Jurnalist yoki blogger sifatida IMKON haqida yozmoqchimisiz?
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', fontSize: '0.9375rem', color: 'var(--page-fg-muted)', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
            <li><strong>Email:</strong> press@imkon.uz</li>
            <li><strong>Telegram:</strong> @imkon_press</li>
            <li><strong>Javob muddati:</strong> 24 soat ichida</li>
          </ul>
          <ShareButtons />
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/press" />
      </div>
    </PageLayout>
  );
}
