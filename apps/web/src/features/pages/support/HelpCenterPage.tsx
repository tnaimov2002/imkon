import { useState } from 'react';
import { PageLayout, PageHeader, Breadcrumbs, FeedbackWidget, AccordionGroup, type AccordionItem } from '../_shared';
import { Search, GraduationCap, Briefcase, HeartPulse, Users, Shield, Settings, HelpCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface HelpArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readingTime: number;
}

const CATEGORIES: { key: string; label: string; icon: LucideIcon; color: string }[] = [
  { key: 'getting_started', label: "Boshlash", icon: HelpCircle, color: '#1e40af' },
  { key: 'education', label: "Ta'lim moduli", icon: GraduationCap, color: '#1e40af' },
  { key: 'employment', label: "Ish moduli", icon: Briefcase, color: '#047857' },
  { key: 'health', label: "Salomatlik moduli", icon: HeartPulse, color: '#be123c' },
  { key: 'social', label: "Ijtimoiy yordam", icon: Users, color: '#b45309' },
  { key: 'account', label: "Hisob va xavfsizlik", icon: Shield, color: '#6d28d9' },
  { key: 'accessibility', label: "Maxsus imkoniyatlar", icon: Settings, color: '#059669' },
];

const HELP_ARTICLES: HelpArticle[] = [
  { slug: 'royxatdan-otish', title: "Ro'yxatdan qanday o'tish kerak", excerpt: "IMKON platformasiga bosqichma-bosqich ro'yxatdan o'tish qo'llanmasi", category: 'getting_started', readingTime: 3 },
  { slug: 'profil-sozlash', title: "Profilni to'ldirish va sozlash", excerpt: "Profilingizni to'ldiring — AI sizga mos takliflar berishi uchun", category: 'getting_started', readingTime: 4 },
  { slug: 'til-ozgartirish', title: "Tilni qanday o'zgartirish mumkin", excerpt: "O'zbek (lotin), O'zbek (kirill), Rus yoki Ingliz tiliga o'tish", category: 'getting_started', readingTime: 2 },
  { slug: 'kurs-topish', title: "O'zingizga mos kurs qanday topish", excerpt: "AI tavsiyalari asosida yoki qo'lda qidirish orqali kurs tanlash", category: 'education', readingTime: 4 },
  { slug: 'kurs-baholash', title: "Kurs muallifiga baho va sharh qoldirish", excerpt: "Kurs tugagandan so'ng baholash tizimi qanday ishlaydi", category: 'education', readingTime: 2 },
  { slug: 'sertifikat-olish', title: "Sertifikat qanday olish mumkin", excerpt: "Kursni tugatgandan so'ng davlat sertifikati qanday beriladi", category: 'education', readingTime: 3 },
  { slug: 'vakansiya-ariza', title: "Vakansiyaga qanday ariza topshirish", excerpt: "O'zingizga mos ish topish va ariza jarayonini boshlash", category: 'employment', readingTime: 4 },
  { slug: 'cv-yaratish', title: "AI yordamida CV yaratish", excerpt: "Sun'iy intellekt sizning ma'lumotlaringiz asosida professional CV tuzadi", category: 'employment', readingTime: 5 },
  { slug: 'intervyu-tayyorgarlik', title: "Intervyuga AI bilan tayyorgarlik", excerpt: "AI bilan mashq qilish orqali ish suhbatiga tayyorlaning", category: 'employment', readingTime: 3 },
  { slug: 'vitek-yuklash', title: "VITEK hujjatini qanday yuklash", excerpt: "VITEK hujjatingizni skanerdan yoki rasmdan platforma orqali yuklang", category: 'health', readingTime: 3 },
  { slug: 'telemeditsina', title: "Online shifokor maslahatini olish", excerpt: "Telemeditsina orqali shifokor maslahatiga yozilish bosqichlari", category: 'health', readingTime: 4 },
  { slug: 'volontyor-topish', title: "Volontyor yordamini so'rash", excerpt: "Yaqin atrofdagi volontyorlarni topish va yordam so'rash", category: 'social', readingTime: 3 },
  { slug: 'xayriya-ariza', title: "Xayriya kampaniyasi yaratish", excerpt: "Mablag' yig'ish uchun shaffof kampaniya qanday ochish mumkin", category: 'social', readingTime: 4 },
  { slug: 'parol-tiklash', title: "Parolni tiklash yoki o'zgartirish", excerpt: "Parolni unutsangiz yoki o'zgartirmoqchi bo'lsangiz", category: 'account', readingTime: 2 },
  { slug: 'malumotlar-yuklab-olish', title: "Shaxsiy ma'lumotlaringizni yuklab olish", excerpt: "GDPR muvofiqligi — barcha ma'lumotlaringizni eksport qilish", category: 'account', readingTime: 3 },
  { slug: 'hisob-ochirish', title: "Hisobingizni qanday o'chirish", excerpt: "Hisobingizni butunlay o'chirish va ma'lumotlarni tozalash bosqichlari", category: 'account', readingTime: 2 },
  { slug: 'shrift-ozgartirish', title: "Shrift o'lchamini o'zgartirish", excerpt: "Matnni kattalashtirish yoki kichiklashtirish — 100% dan 300% gacha", category: 'accessibility', readingTime: 2 },
  { slug: 'contrast-rejim', title: "Yuqori kontrast rejimini yoqish", excerpt: "4 xil kontrast rejimi — oq-qora, qora-oq, sariq-qora", category: 'accessibility', readingTime: 2 },
  { slug: 'klaviatura-qollanma', title: "Faqat klaviatura orqali foydalanish", excerpt: "Barcha asosiy funksiyalarni faqat klaviatura bilan boshqarish", category: 'accessibility', readingTime: 5 },
];

export function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredArticles = HELP_ARTICLES.filter((article) => {
    const matchesSearch = searchQuery === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !activeCategory || article.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedArticles: Record<string, HelpArticle[]> = {};
  filteredArticles.forEach((article) => {
    const cat = article.category;
    if (!(cat in groupedArticles)) groupedArticles[cat] = [];
    groupedArticles[cat]!.push(article);
  });

  return (
    <PageLayout
      title="Yordam markazi"
      description="IMKON platformasi bo'yicha qo'llanmalar, ko'rsatmalar va tez-tez so'raladigan savollar"
      relatedLinks={[
        { to: '/faq', label: "Ko'p so'raladigan savollar" },
        { to: '/contact', label: "Bog'lanish" },
        { to: '/legal-aid', label: "Yuridik maslahat" },
      ]}
    >
      <PageHeader
        title="Yordam markazi"
        subtitle="IMKON platformasidan qanday foydalanish bo'yicha batafsil qo'llanmalar va javobar"
        gradient="blue"
      >
        <Breadcrumbs items={[{ label: "Yordam markazi" }]} />
      </PageHeader>

      {/* Search */}
      <section className="page-section page-section--bordered" aria-label="Qidirish">
        <div className="page-container page-container--narrow">
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{
              position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)',
              color: 'var(--page-fg-subtle)', pointerEvents: 'none',
            }} aria-hidden="true" />
            <input
              type="search"
              placeholder="Savolni yozing, masalan: parolni tiklash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '16px 16px 16px 48px', fontSize: '1rem',
                border: '2px solid var(--page-border)', borderRadius: 'var(--page-radius)',
                background: 'var(--page-bg)', color: 'var(--page-fg)',
                minHeight: '56px',
              }}
              aria-label="Yordam maqolalarini qidirish"
            />
          </div>
        </div>
      </section>

      {/* Category tiles */}
      <section className="page-section page-section--muted" aria-label="Toifalar">
        <div className="page-container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            <button
              className={`page-tab ${!activeCategory ? 'page-tab--active' : ''}`}
              onClick={() => setActiveCategory(null)}
              style={{ borderBottom: 'none', borderRadius: '8px', border: '1px solid var(--page-border)' }}
            >
              Barchasi
            </button>
            {CATEGORIES.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`page-tab ${activeCategory === key ? 'page-tab--active' : ''}`}
                onClick={() => setActiveCategory(activeCategory === key ? null : key)}
                style={{ borderBottom: 'none', borderRadius: '8px', border: '1px solid var(--page-border)', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="page-section" aria-labelledby="articles-heading">
        <div className="page-container">
          <h2 id="articles-heading" className="page-section__heading" style={{ fontSize: '1.25rem' }}>
            {searchQuery ? `"${searchQuery}" bo'yicha natijalar (${filteredArticles.length})` : `Barcha maqolalar (${filteredArticles.length})`}
          </h2>

          {Object.keys(groupedArticles).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--page-fg-muted)' }}>
              <HelpCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} aria-hidden="true" />
              <p>Hech narsa topilmadi. Iltimos, boshqa so'z bilan qidiring yoki <Link to="/contact" style={{ color: 'var(--page-primary)' }}>biz bilan bog'laning</Link>.</p>
            </div>
          ) : (
            Object.entries(groupedArticles).map(([catKey, articles]) => {
              const catInfo = CATEGORIES.find(c => c.key === catKey);
              return (
                <div key={catKey} style={{ marginBottom: '2rem' }}>
                  <h3 style={{
                    fontFamily: 'var(--page-font-heading)', fontSize: '1.0625rem', fontWeight: 700,
                    color: catInfo?.color || 'var(--page-fg)', margin: '0 0 12px',
                    display: 'flex', alignItems: 'center', gap: '8px',
                  }}>
                    {catInfo && <catInfo.icon size={18} aria-hidden="true" />}
                    {catInfo?.label || catKey}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {articles.map((article) => (
                      <Link
                        key={article.slug}
                        to={`/help/${article.slug}`}
                        className="page-related__link"
                        style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}
                      >
                        <span style={{ fontWeight: 600, color: 'var(--page-fg)' }}>{article.title}</span>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--page-fg-muted)' }}>
                          {article.excerpt} · {article.readingTime} daqiqa
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Still need help */}
      <section className="page-section page-section--muted" aria-labelledby="still-help-heading">
        <div className="page-container page-container--narrow" style={{ textAlign: 'center' }}>
          <h2 id="still-help-heading" className="page-section__heading">Javob topa olmadingizmi?</h2>
          <p style={{ color: 'var(--page-fg-muted)', marginBottom: '20px' }}>
            Jamoamiz sizga yordam berishga tayyor — har qanday savol va muammolaringiz bilan murojaat qiling
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" className="landing-btn landing-btn--primary">
              Bog'lanish <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/faq" className="landing-btn landing-btn--outline">
              FAQ ko'rish
            </Link>
          </div>
        </div>
      </section>

      <div className="page-container page-container--narrow" style={{ paddingBlock: '2rem' }}>
        <FeedbackWidget pagePath="/help" />
      </div>
    </PageLayout>
  );
}
