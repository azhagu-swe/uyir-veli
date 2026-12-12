'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type ThemeId = 'light' | 'dark' | 'paper' | 'abyss';

export const THEME_STORAGE_KEY = 'app-theme';

export const THEME_ORDER: ThemeId[] = ['light', 'dark', 'paper', 'abyss'];

export const THEME_META: Record<
  ThemeId,
  {
    bg: string;
    card: string;
    accent: string;
    text: string;
    themeColor: string;
    isDark: boolean;
  }
> = {
  light: {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    accent: '#1B5E20',
    text: '#0F172A',
    themeColor: '#1B5E20',
    isDark: false,
  },
  dark: {
    bg: '#111318',
    card: '#1E222B',
    accent: '#34D399',
    text: '#F1F5F9',
    themeColor: '#111318',
    isDark: true,
  },
  paper: {
    bg: '#F7F3E8',
    card: '#FBF8F1',
    accent: '#A0522D',
    text: '#292524',
    themeColor: '#F7F3E8',
    isDark: false,
  },
  abyss: {
    bg: '#04070D',
    card: '#0C1220',
    accent: '#38BDF8',
    text: '#E2E8F0',
    themeColor: '#04070D',
    isDark: true,
  },
};

function detectInitialTheme(): ThemeId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (
      attr === 'light' ||
      attr === 'dark' ||
      attr === 'paper' ||
      attr === 'abyss'
    ) {
      return attr;
    }
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (
        saved === 'light' ||
        saved === 'dark' ||
        saved === 'paper' ||
        saved === 'abyss'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage failures
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  }
  return 'light';
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (next: ThemeId) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<ThemeId>('light');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setThemeState(detectInitialTheme());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const meta = THEME_META[theme];
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = meta.isDark
        ? 'dark'
        : 'light';
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', meta.themeColor);
      }
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme, hydrated]);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    });
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, cycleTheme }),
    [theme, setTheme, cycleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
