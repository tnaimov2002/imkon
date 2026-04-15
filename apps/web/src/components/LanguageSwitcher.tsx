import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES, LANGUAGE_NAMES, type SupportedLanguage } from '@imkon/i18n';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const handleChange = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('imkon_language', lang);
    document.documentElement.lang = lang === 'uz-cyrl' ? 'uz' : lang;
  };

  return (
    <div className="relative inline-flex items-center gap-2">
      <Globe className="h-5 w-5 text-gray-500" aria-hidden="true" />
      <label htmlFor="language-select" className="sr-only">
        {t('language_switcher')}
      </label>
      <select
        id="language-select"
        value={i18n.language}
        onChange={(e) => handleChange(e.target.value as SupportedLanguage)}
        className="h-10 min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 pr-8 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2 appearance-none cursor-pointer"
        aria-label={t('language_switcher')}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {LANGUAGE_NAMES[lang]}
          </option>
        ))}
      </select>
    </div>
  );
}
