import React, { createContext, useContext, useState } from 'react';
import { Language, translations } from '../i18n/translations';

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (typeof translations)['en'] | (typeof translations)['ta'];
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: translations.en,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('elqyra_lang');
    return saved === 'ta' ? 'ta' : 'en';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem('elqyra_lang', next);
  };

  const toggleLang = () => setLang(lang === 'en' ? 'ta' : 'en');

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t: translations[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
