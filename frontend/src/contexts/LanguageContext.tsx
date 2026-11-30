import { createContext, useCallback, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SupportedLanguage, TranslationMap } from '../types/common';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import kn from '../translations/kn.json';

const translations: Record<SupportedLanguage, TranslationMap> = { en, te, hi, kn };

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

export const LanguageContext = createContext<LanguageContextType | null>(null);

function getNestedValue(obj: TranslationMap, path: string): string | undefined {
  const keys = path.split('.');
  let current: TranslationMap | string = obj;
  for (const key of keys) {
    if (typeof current === 'string') return undefined;
    current = current[key] as TranslationMap | string;
    if (current === undefined) return undefined;
  }
  return typeof current === 'string' ? current : undefined;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useLocalStorage<SupportedLanguage>('language', 'en');

  const t = useCallback(
    (key: string): string => {
      const value = getNestedValue(translations[language], key);
      if (value !== undefined) return value;
      // Fallback to English
      const fallback = getNestedValue(translations.en, key);
      return fallback ?? key;
    },
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
