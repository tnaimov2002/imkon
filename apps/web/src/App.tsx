import { useState, useCallback } from 'react';

/**
 * Bilingual content — validates i18n integration path for Phase 1.
 * Two static strings in Uzbek (Latin) and English.
 */
const content = {
  uz: {
    title: 'IMKON — Inklyuziv imkoniyatlar platformasi',
    subtitle:
      "Nogironligi bo'lgan shaxslar uchun ta'lim, ish, sog'liq va ijtimoiy yordam — barchasi bitta platformada.",
    tagline: "Har bir inson uchun teng imkoniyatlar",
    switchLabel: 'Switch to English',
    accessibilityHint:
      "Maxsus imkoniyatlar panelini ochish uchun Alt+A tugmasini bosing",
    toastMessage: "IMKON platformasiga xush kelibsiz! 🎉",
    showToastLabel: 'Platformani sinab ko\'ring',
    features: {
      education: "Ta'lim",
      employment: "Ish joylari",
      health: "Sog'liq",
      social: "Ijtimoiy yordam",
      accessibility: "Maxsus imkoniyatlar",
    },
  },
  en: {
    title: 'IMKON — Inclusive Opportunities Platform',
    subtitle:
      'Education, employment, healthcare, and social support for persons with disabilities — all in one platform.',
    tagline: 'Equal opportunities for every person',
    switchLabel: "O'zbekchaga o'tish",
    accessibilityHint:
      'Press Alt+A to open the accessibility preferences panel',
    toastMessage: 'Welcome to IMKON! 🎉',
    showToastLabel: 'Try the platform',
    features: {
      education: 'Education',
      employment: 'Employment',
      health: 'Healthcare',
      social: 'Social Support',
      accessibility: 'Accessibility',
    },
  },
} as const;

type Language = keyof typeof content;

export function App() {
  const [lang, setLang] = useState<Language>('uz');
  const [toastVisible, setToastVisible] = useState(false);

  const t = content[lang];

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'uz' ? 'en' : 'uz'));
  }, []);

  const showToast = useCallback(() => {
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 4000);
  }, []);

  return (
    <>
      {/* Skip to main content — first focusable element */}
      <a href="#main-content" className="skip-to-content">
        {lang === 'uz' ? 'Asosiy kontentga o\'tish' : 'Skip to main content'}
      </a>

      {/* Header */}
      <header
        className="border-b border-gray-200 bg-white"
        role="banner"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white font-bold text-lg"
              aria-hidden="true"
            >
              I
            </div>
            <span className="text-xl font-bold text-gray-900">IMKON</span>
          </div>
          <button
            onClick={toggleLanguage}
            className="min-h-touch min-w-touch rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-3 focus-visible:outline-accent-500"
            aria-label={t.switchLabel}
            id="language-switcher"
          >
            {t.switchLabel}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-5xl px-6 py-16"
        role="main"
      >
        {/* Hero */}
        <section className="text-center" aria-labelledby="hero-title">
          <h1
            id="hero-title"
            className="mb-6 text-4xl font-bold leading-tight text-gray-900 sm:text-3xl"
          >
            {t.title}
          </h1>
          <p className="mx-auto mb-4 max-w-2xl text-lg text-gray-600">
            {t.subtitle}
          </p>
          <p className="mb-10 text-base font-medium text-primary-500" role="doc-subtitle">
            {t.tagline}
          </p>

          <button
            onClick={showToast}
            className="inline-flex min-h-touch items-center gap-2 rounded-xl bg-primary-500 px-8 py-3 text-base font-semibold text-white shadow-md transition-all hover:bg-primary-600 hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent-500 active:scale-[0.98]"
            id="try-platform-button"
          >
            {t.showToastLabel}
          </button>
        </section>

        {/* Module cards */}
        <section
          className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5"
          aria-label={lang === 'uz' ? 'Platforma modullari' : 'Platform modules'}
        >
          {(
            Object.entries(t.features) as [string, string][]
          ).map(([key, label]) => (
            <div
              key={key}
              className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm transition-all hover:border-primary-300 hover:shadow-md"
            >
              <div
                className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-500"
                aria-hidden="true"
              >
                {moduleIcons[key as keyof typeof moduleIcons]}
              </div>
              <h2 className="text-base font-semibold text-gray-900">{label}</h2>
            </div>
          ))}
        </section>

        {/* Accessibility hint */}
        <p
          className="mt-16 text-center text-sm text-gray-500"
          role="note"
          aria-live="polite"
        >
          {t.accessibilityHint}
        </p>
      </main>

      {/* Toast notification */}
      {toastVisible && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-gray-900 px-6 py-4 text-white shadow-2xl"
        >
          <span className="text-base">{t.toastMessage}</span>
          <button
            onClick={() => setToastVisible(false)}
            className="min-h-touch min-w-touch rounded-lg p-2 text-gray-400 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            aria-label={lang === 'uz' ? 'Yopish' : 'Close'}
          >
            ✕
          </button>
        </div>
      )}

      {/* Footer */}
      <footer
        className="mt-20 border-t border-gray-200 bg-gray-50 py-8 text-center text-sm text-gray-500"
        role="contentinfo"
      >
        <p>
          © {new Date().getFullYear()} IMKON.{' '}
          {lang === 'uz'
            ? "Barcha huquqlar himoyalangan."
            : 'All rights reserved.'}
        </p>
      </footer>
    </>
  );
}

/** Simple SVG icons for module cards (accessible: aria-hidden on decorative) */
const moduleIcons = {
  education: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 1.1 2.7 3 6 3s6-1.9 6-3v-5" />
    </svg>
  ),
  employment: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  health: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  ),
  social: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  accessibility: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="7" r="1" fill="currentColor" />
      <path d="M7.5 10h9M9 18l3-8 3 8" />
    </svg>
  ),
} as const;
