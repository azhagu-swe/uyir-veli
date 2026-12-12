'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Language } from '../types/index.ts';
import {
  detectBrowserLanguage,
  detectInitialLanguage,
  formatMessage,
  getDictionary,
  STORAGE_LANG_KEY,
  type Dictionary,
} from './index.ts';

interface I18nContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  resetToBrowserLanguage: () => void;
  t: Dictionary;
  format: (template: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Language>('ta');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLangState(detectInitialLanguage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang, hydrated]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const resetToBrowserLanguage = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_LANG_KEY);
    } catch {
      // Ignore storage access errors
    }
    const detected =
      typeof navigator !== 'undefined'
        ? detectBrowserLanguage(navigator.language, navigator.languages)
        : 'en';
    setLangState(detected);
  }, []);

  const t = useMemo(() => getDictionary(lang), [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      resetToBrowserLanguage,
      t,
      format: formatMessage,
    }),
    [lang, setLang, resetToBrowserLanguage, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
