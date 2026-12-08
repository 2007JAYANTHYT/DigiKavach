import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { getPersistentItem, setPersistentItem } from '../utils/secureStorage';

export type Theme = 'light' | 'dark';

function parseStoredTheme(raw: string | null): Theme | null {
  if (!raw) return null;
  let candidate = raw.trim();
  try {
    const parsed = JSON.parse(candidate);
    if (typeof parsed === 'string') candidate = parsed.trim();
  } catch {
    // Allow plain string values cleanly
  }
  return candidate === 'dark' ? 'dark' : candidate === 'light' ? 'light' : null;
}

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLockedLight: (locked: boolean) => void;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      return parseStoredTheme(localStorage.getItem('theme')) || 'light';
    } catch {
      return 'light';
    }
  });
  const [lockedLight, setLockedLight] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/login'
  );

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    void setPersistentItem('theme', JSON.stringify(next));
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'light' ? 'dark' : 'light';
      void setPersistentItem('theme', JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void (async () => {
      const saved = parseStoredTheme(await getPersistentItem('theme'));
      if (saved) {
        setThemeState((prev) => (prev === saved ? prev : saved));
      }
    })();
  }, []);

  const effectiveDark = !lockedLight && theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', effectiveDark);
    root.style.colorScheme = effectiveDark ? 'dark' : 'light';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', effectiveDark ? '#070f1f' : '#0f1f3d');
    }
  }, [effectiveDark]);

  const value = useMemo(
    () => ({ theme, isDark: effectiveDark, setTheme, toggleTheme, setLockedLight }),
    [theme, effectiveDark, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: 'light',
      isDark: false,
      setTheme: () => {},
      toggleTheme: () => {},
      setLockedLight: () => {},
    };
  }
  return ctx;
}
