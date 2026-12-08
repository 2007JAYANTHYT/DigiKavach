import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import type { SupportedLanguage, TranslationMap } from '../types/common';
import { getPersistentItem, setPersistentItem } from '../utils/secureStorage';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import kn from '../translations/kn.json';

const translations: Record<SupportedLanguage, TranslationMap> = { en, te, hi, kn };
const VALID_LANGS = new Set<SupportedLanguage>(['en', 'te', 'hi', 'kn']);

function normalizeStoredLanguage(raw: string | null): SupportedLanguage | null {
  if (!raw) return null;
  let candidate = raw.trim();
  try {
    const parsed = JSON.parse(candidate);
    if (typeof parsed === 'string') candidate = parsed.trim();
  } catch {
    // Allow plain string values such as "te" without JSON quotes
  }
  return VALID_LANGS.has(candidate as SupportedLanguage) ? (candidate as SupportedLanguage) : null;
}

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
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      return normalizeStoredLanguage(localStorage.getItem('language')) || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    if (!VALID_LANGS.has(lang)) return;
    setLanguageState(lang);
    void setPersistentItem('language', JSON.stringify(lang));
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void (async () => {
      const saved = normalizeStoredLanguage(await getPersistentItem('language'));
      if (saved) {
        setLanguageState((prev) => (prev === saved ? prev : saved));
      }
    })();
  }, []);

  useEffect(() => {
    const onSync = (evt: Event) => {
      const next = normalizeStoredLanguage((evt as CustomEvent<string>).detail || null);
      if (next) {
        setLanguageState(next);
        void setPersistentItem('language', JSON.stringify(next));
      }
    };
    window.addEventListener('digikavach:language-sync', onSync);
    return () => window.removeEventListener('digikavach:language-sync', onSync);
  }, []);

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
