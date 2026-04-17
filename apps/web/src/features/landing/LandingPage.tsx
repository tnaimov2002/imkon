import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Globe,
  ChevronDown,
  Check,
  ArrowRight,
  UserPlus,
  Bot,
  Sparkles,
  BookOpen,
  Briefcase,
  FileSearch,
  MessageCircle,
  Languages,
  Hand,
  Mic,
  Monitor,
  Eye,
  Type,
  Keyboard,
  Menu,
  X,
  Send,
  Play,
} from 'lucide-react';
import { MODULES, type ModuleConfig } from './data/modules';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useState, useEffect, useRef } from 'react';

/* ============================================================
   SECTION 1: NAVIGATION HEADER
   ============================================================ */

function LandingHeader() {
  const { t } = useTranslation('landing');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { href: '#modules', label: t('nav.modules') },
    { href: '#stories', label: t('nav.stories') },
    { href: '#partners', label: t('nav.partners') },
    { href: '#help', label: t('nav.help') },
  ];

  return (
    <header
      className={`landing-header ${scrolled ? 'landing-header--scrolled' : ''}`}
      role="banner"
    >
      <div className="landing-container landing-header__inner">
        {/* Logo */}
        <a href="/" className="landing-logo" aria-label="IMKON">
          <div className="landing-logo__mark">I</div>
          <span className="landing-logo__text">IMKON</span>
        </a>

        {/* Desktop nav */}
        <nav className="landing-nav" aria-label="Main navigation">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href} className="landing-nav__link">{label}</a>
          ))}
        </nav>

        {/* Right side */}
        <div className="landing-header__actions">
          <LanguageSwitcher />
          <Link to="/sign-in" className="landing-btn landing-btn--ghost">{t('nav.sign_in')}</Link>
          <Link to="/sign-up" className="landing-btn landing-btn--primary">{t('nav.sign_up')}</Link>
          <button
            className="landing-hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="landing-icon" /> : <Menu className="landing-icon" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="landing-mobile-nav" aria-label="Mobile navigation">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href} className="landing-mobile-nav__link" onClick={() => setMobileOpen(false)}>
              {label}
            </a>
          ))}
          <div className="landing-mobile-nav__actions">
            <Link to="/sign-in" className="landing-btn landing-btn--ghost landing-btn--full" onClick={() => setMobileOpen(false)}>
              {t('nav.sign_in')}
            </Link>
            <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--full" onClick={() => setMobileOpen(false)}>
              {t('nav.sign_up')}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

/* ============================================================
   SECTION 2: HERO
   ============================================================ */

function HeroSection() {
  const { t } = useTranslation('landing');

  return (
    <section className="landing-hero" aria-labelledby="hero-heading">
      {/* Abstract inclusion illustration — CSS only */}
      <div className="landing-hero__decoration" aria-hidden="true">
        <div className="landing-hero__circle landing-hero__circle--1" />
        <div className="landing-hero__circle landing-hero__circle--2" />
        <div className="landing-hero__circle landing-hero__circle--3" />
        <div className="landing-hero__circle landing-hero__circle--4" />
        <div className="landing-hero__circle landing-hero__circle--5" />
      </div>

      <div className="landing-container landing-hero__content">
        <h1 id="hero-heading" className="landing-hero__headline">
          {t('hero.headline')}
        </h1>
        <p className="landing-hero__sub">{t('hero.sub')}</p>

        <div className="landing-hero__ctas">
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">
            {t('hero.cta_primary')}
            <ArrowRight className="landing-icon" aria-hidden="true" />
          </Link>
          <a href="#modules" className="landing-btn landing-btn--outline landing-btn--lg">
            {t('hero.cta_secondary')}
          </a>
        </div>

        <p className="landing-hero__trust">{t('hero.trust')}</p>
      </div>

      {/* Scroll indicator */}
      <div className="landing-hero__scroll" aria-hidden="true">
        <ChevronDown className="landing-hero__chevron" />
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 3: IMPACT STATISTICS
   ============================================================ */

function ImpactStats() {
  const { t } = useTranslation('landing');

  const stats = [
    { value: '2.5M+', label: t('stats.people') },
    { value: '5', label: t('stats.modules') },
    { value: '24/7', label: t('stats.ai') },
    { value: '4', label: t('stats.languages') },
  ];

  return (
    <section className="landing-stats" aria-label="Impact statistics">
      <div className="landing-container landing-stats__grid">
        {stats.map(({ value, label }) => (
          <div key={label} className="landing-stats__item">
            <span className="landing-stats__value">{value}</span>
            <span className="landing-stats__label">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 4: MODULES SHOWCASE
   ============================================================ */

function ModuleCard({ module }: { module: ModuleConfig }) {
  const { t } = useTranslation('landing');
  const Icon = module.icon;

  return (
    <article
      className="landing-module-card"
      style={{ '--module-accent': module.accentColor, '--module-bg': module.accentBgSubtle } as React.CSSProperties}
    >
      <div className="landing-module-card__header">
        <span className="landing-module-card__number">{module.number}</span>
        <div className="landing-module-card__icon-wrap" style={{ backgroundColor: module.accentBgSubtle }}>
          <Icon className="landing-module-card__icon" style={{ color: module.accentColor }} aria-hidden="true" />
        </div>
      </div>

      <h3 className="landing-module-card__name">{t(`${module.i18nKey}.name`)}</h3>
      <p className="landing-module-card__tagline">{t(`${module.i18nKey}.tagline`)}</p>

      <ul className="landing-module-card__features" role="list">
        {['f1', 'f2', 'f3', 'f4'].map((fKey) => (
          <li key={fKey}>
            <Check className="landing-module-card__check" style={{ color: module.accentColor }} aria-hidden="true" />
            {t(`${module.i18nKey}.${fKey}`)}
          </li>
        ))}
      </ul>

      <a
        href={`/modules/${module.slug}`}
        className="landing-module-card__link"
        style={{ color: module.accentColor }}
      >
        {t('modules_section.learn_more')}
        <ArrowRight className="landing-icon--sm" aria-hidden="true" />
      </a>
    </article>
  );
}

function ModulesShowcase() {
  const { t } = useTranslation('landing');

  return (
    <section id="modules" className="landing-section" aria-labelledby="modules-heading">
      <div className="landing-container">
        <div className="landing-section__header">
          <h2 id="modules-heading" className="landing-section__heading">{t('modules_section.heading')}</h2>
          <p className="landing-section__sub">{t('modules_section.sub')}</p>
        </div>

        <div className="landing-modules-grid">
          {MODULES.map((mod) => (
            <ModuleCard key={mod.id} module={mod} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 5: HOW IT WORKS
   ============================================================ */

function HowItWorks() {
  const { t } = useTranslation('landing');

  const steps = [
    { icon: UserPlus, titleKey: 'step1_title', descKey: 'step1_desc', num: '1' },
    { icon: Bot, titleKey: 'step2_title', descKey: 'step2_desc', num: '2' },
    { icon: Sparkles, titleKey: 'step3_title', descKey: 'step3_desc', num: '3' },
  ];

  return (
    <section className="landing-section landing-section--muted" aria-labelledby="how-heading">
      <div className="landing-container">
        <h2 id="how-heading" className="landing-section__heading">{t('how_it_works.heading')}</h2>

        <div className="landing-steps">
          {steps.map(({ icon: Icon, titleKey, descKey, num }, idx) => (
            <div key={num} className="landing-step">
              <div className="landing-step__number">{num}</div>
              <div className="landing-step__icon-wrap">
                <Icon className="landing-step__icon" aria-hidden="true" />
              </div>
              <h3 className="landing-step__title">{t(`how_it_works.${titleKey}`)}</h3>
              <p className="landing-step__desc">{t(`how_it_works.${descKey}`)}</p>
              {idx < 2 && <div className="landing-step__connector" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 6: ACCESSIBILITY COMMITMENT
   ============================================================ */

function AccessibilityCommitment() {
  const { t } = useTranslation('landing');

  const badges = [
    { icon: Hand, key: 'badge_sign_language' },
    { icon: Mic, key: 'badge_voice_control' },
    { icon: Monitor, key: 'badge_screen_reader' },
    { icon: Eye, key: 'badge_high_contrast' },
    { icon: Type, key: 'badge_simple_language' },
    { icon: Keyboard, key: 'badge_keyboard_nav' },
  ];

  return (
    <section className="landing-section" aria-labelledby="a11y-heading">
      <div className="landing-container">
        <div className="landing-a11y">
          <div className="landing-a11y__content">
            <h2 id="a11y-heading" className="landing-section__heading landing-section__heading--left">
              {t('a11y_section.heading')}
            </h2>
            <p className="landing-a11y__description">{t('a11y_section.description')}</p>
          </div>
          <div className="landing-a11y__visual" aria-hidden="true">
            <div className="landing-a11y__demo">
              <div className="landing-a11y__demo-bar">
                <span className="landing-a11y__demo-dot" />
                <span className="landing-a11y__demo-dot" />
                <span className="landing-a11y__demo-dot" />
              </div>
              <div className="landing-a11y__demo-body">
                <div className="landing-a11y__demo-line landing-a11y__demo-line--w60" />
                <div className="landing-a11y__demo-line landing-a11y__demo-line--w80" />
                <div className="landing-a11y__demo-line landing-a11y__demo-line--w40" />
                <div className="landing-a11y__demo-focus" />
              </div>
            </div>
          </div>
        </div>

        <div className="landing-a11y__badges">
          {badges.map(({ icon: Icon, key }) => (
            <div key={key} className="landing-a11y__badge">
              <Icon className="landing-a11y__badge-icon" aria-hidden="true" />
              <span>{t(`a11y_section.${key}`)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 7: AI FEATURES
   ============================================================ */

function AIFeatures() {
  const { t } = useTranslation('landing');

  const features = [
    { icon: BookOpen, titleKey: 'f1_title', descKey: 'f1_desc' },
    { icon: Briefcase, titleKey: 'f2_title', descKey: 'f2_desc' },
    { icon: FileSearch, titleKey: 'f3_title', descKey: 'f3_desc' },
    { icon: MessageCircle, titleKey: 'f4_title', descKey: 'f4_desc' },
    { icon: Languages, titleKey: 'f5_title', descKey: 'f5_desc' },
  ];

  return (
    <section className="landing-section landing-section--muted" aria-labelledby="ai-heading">
      <div className="landing-container">
        <div className="landing-section__header">
          <h2 id="ai-heading" className="landing-section__heading">{t('ai_section.heading')}</h2>
          <p className="landing-section__sub">{t('ai_section.sub')}</p>
        </div>

        <div className="landing-ai-grid">
          {features.map(({ icon: Icon, titleKey, descKey }) => (
            <div key={titleKey} className="landing-ai-card">
              <div className="landing-ai-card__icon-wrap">
                <Icon className="landing-ai-card__icon" aria-hidden="true" />
              </div>
              <h3 className="landing-ai-card__title">{t(`ai_section.${titleKey}`)}</h3>
              <p className="landing-ai-card__desc">{t(`ai_section.${descKey}`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 8: TESTIMONIALS
   ============================================================ */

function Testimonials() {
  const { t } = useTranslation('landing');

  const items = [
    { nameKey: 't1_name', cityKey: 't1_city', quoteKey: 't1_quote', moduleKey: 't1_module', color: '#1e40af' },
    { nameKey: 't2_name', cityKey: 't2_city', quoteKey: 't2_quote', moduleKey: 't2_module', color: '#be123c' },
    { nameKey: 't3_name', cityKey: 't3_city', quoteKey: 't3_quote', moduleKey: 't3_module', color: '#b45309' },
  ];

  return (
    <section id="stories" className="landing-section" aria-labelledby="testimonials-heading">
      <div className="landing-container">
        <h2 id="testimonials-heading" className="landing-section__heading">{t('testimonials.heading')}</h2>

        <div className="landing-testimonials-grid">
          {items.map(({ nameKey, cityKey, quoteKey, moduleKey, color }) => (
            <blockquote key={nameKey} className="landing-testimonial">
              <div className="landing-testimonial__avatar" style={{ backgroundColor: color }} aria-hidden="true">
                {t(`testimonials.${nameKey}`).charAt(0)}
              </div>
              <p className="landing-testimonial__quote">"{t(`testimonials.${quoteKey}`)}"</p>
              <footer className="landing-testimonial__footer">
                <cite className="landing-testimonial__name">{t(`testimonials.${nameKey}`)}</cite>
                <span className="landing-testimonial__city">{t(`testimonials.${cityKey}`)}</span>
                <span className="landing-testimonial__module" style={{ color }}>{t(`testimonials.${moduleKey}`)}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 9: PARTNERS
   ============================================================ */

function Partners() {
  const { t } = useTranslation('landing');

  const partnerKeys = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

  return (
    <section id="partners" className="landing-section landing-section--muted" aria-labelledby="partners-heading">
      <div className="landing-container">
        <h2 id="partners-heading" className="landing-section__heading">{t('partners.heading')}</h2>

        <div className="landing-partners-grid">
          {partnerKeys.map((key) => (
            <div key={key} className="landing-partner">
              {/* TODO: Replace with real partner logos */}
              <span className="landing-partner__text">{t(`partners.${key}`)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 10: FINAL CTA
   ============================================================ */

function FinalCTA() {
  const { t } = useTranslation('landing');

  return (
    <section className="landing-cta" aria-labelledby="cta-heading">
      <div className="landing-container landing-cta__content">
        <h2 id="cta-heading" className="landing-cta__heading">{t('final_cta.heading')}</h2>
        <p className="landing-cta__sub">{t('final_cta.sub')}</p>
        <div className="landing-cta__actions">
          <Link to="/sign-up" className="landing-btn landing-btn--primary landing-btn--lg">
            {t('final_cta.cta_primary')}
            <ArrowRight className="landing-icon" aria-hidden="true" />
          </Link>
          <button className="landing-btn landing-btn--outline landing-btn--lg landing-btn--on-dark">
            <Play className="landing-icon" aria-hidden="true" />
            {t('final_cta.cta_secondary')}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SECTION 11: FOOTER
   ============================================================ */

function LandingFooter() {
  const { t } = useTranslation('landing');
  const { t: tc } = useTranslation('common');

  return (
    <footer className="landing-footer" role="contentinfo">
      <div className="landing-container">
        <div className="landing-footer__grid">
          {/* Brand column */}
          <div className="landing-footer__brand">
            <div className="landing-logo">
              <div className="landing-logo__mark">I</div>
              <span className="landing-logo__text">IMKON</span>
            </div>
            <p className="landing-footer__tagline">{t('footer.tagline')}</p>
            <div className="landing-footer__social">
              {/* TODO: real social links */}
              {['Telegram', 'Instagram', 'YouTube'].map((name) => (
                <a key={name} href="#" className="landing-footer__social-link" aria-label={name}>{name.charAt(0)}</a>
              ))}
            </div>
          </div>

          {/* Modules */}
          <div className="landing-footer__col">
            <h3 className="landing-footer__col-title">{t('footer.col_modules')}</h3>
            {MODULES.map((m) => (
              <a key={m.id} href={`/modules/${m.slug}`} className="landing-footer__link">
                {tc(`modules.${m.id}`)}
              </a>
            ))}
          </div>

          {/* Users */}
          <div className="landing-footer__col">
            <h3 className="landing-footer__col-title">{t('footer.col_users')}</h3>
            {[
              { key: 'help', to: '/help' },
              { key: 'faq', to: '/faq' },
              { key: 'contact', to: '/contact' },
              { key: 'legal_consultation', to: '/legal-aid' },
            ].map(({ key, to }) => (
              <Link key={key} to={to} className="landing-footer__link">{t(`footer.${key}`)}</Link>
            ))}
          </div>

          {/* Organization */}
          <div className="landing-footer__col">
            <h3 className="landing-footer__col-title">{t('footer.col_org')}</h3>
            {[
              { key: 'about', to: '/about' },
              { key: 'partnership', to: '/partnership' },
              { key: 'careers', to: '/careers' },
              { key: 'press', to: '/press' },
            ].map(({ key, to }) => (
              <Link key={key} to={to} className="landing-footer__link">{t(`footer.${key}`)}</Link>
            ))}
          </div>

          {/* Legal */}
          <div className="landing-footer__col">
            <h3 className="landing-footer__col-title">{t('footer.col_legal')}</h3>
            {[
              { key: 'privacy', to: '/legal/privacy' },
              { key: 'terms', to: '/legal/terms' },
              { key: 'cookies', to: '/legal/cookies' },
              { key: 'accessibility_statement', to: '/legal/accessibility-statement' },
            ].map(({ key, to }) => (
              <Link key={key} to={to} className="landing-footer__link">{t(`footer.${key}`)}</Link>
            ))}
          </div>
        </div>

        <div className="landing-footer__bottom">
          <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <p>
            Made with <span aria-label="love">❤️</span> in Bukhara, Uzbekistan
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   LANDING PAGE ORCHESTRATOR
   ============================================================ */

export function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main id="main-content" role="main">
        <HeroSection />
        <ImpactStats />
        <ModulesShowcase />
        <HowItWorks />
        <AccessibilityCommitment />
        <AIFeatures />
        <Testimonials />
        <Partners />
        <FinalCTA />
      </main>
      <LandingFooter />
    </>
  );
}
