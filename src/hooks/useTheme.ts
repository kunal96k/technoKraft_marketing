import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode, ThemePreference } from '../types';

const THEME_STORAGE_KEY = 'tk_theme';

function getSystemTheme(): ThemeMode {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function getInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
    if (getSystemTheme() === 'dark') {
      return 'system';
    }
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export function useTheme() {
  const [themePreference, setThemePreference] = useState<ThemePreference>(
    getInitialThemePreference
  );
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(getSystemTheme);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setSystemTheme(media.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const theme: ThemeMode =
    themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    } catch {
      // Ignore storage write errors
    }
  }, [theme, themePreference]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemePreference(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemePreference((prev) => {
      const effective = prev === 'system' ? getSystemTheme() : prev;
      return effective === 'dark' ? 'light' : 'dark';
    });
  }, []);

  return {
    theme,
    themePreference,
    setTheme,
    setThemePreference,
    toggleTheme,
  };
}
