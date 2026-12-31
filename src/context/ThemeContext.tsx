import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type IdentityTheme = 'dark' | 'light';

export const IDENTITY_THEME_STORAGE_KEY = 'identity_ui_theme_v1';

interface ThemeContextValue {
  theme: IdentityTheme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (next: IdentityTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isValidTheme(value: string | null): value is IdentityTheme {
  return value === 'dark' || value === 'light';
}

function readInitialTheme(): IdentityTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const attr = document.documentElement.getAttribute('data-theme');
    if (isValidTheme(attr)) return attr;
    const saved = window.localStorage.getItem(IDENTITY_THEME_STORAGE_KEY);
    if (isValidTheme(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'dark';
}

function applyThemeToDom(theme: IdentityTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<IdentityTheme>(readInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(IDENTITY_THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === IDENTITY_THEME_STORAGE_KEY && isValidTheme(event.newValue)) {
        setThemeState(event.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setTheme = useCallback((next: IdentityTheme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
