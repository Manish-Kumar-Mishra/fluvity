import { create } from 'zustand';
import type { ThemeMode, ResolvedTheme } from '@/types/theme';

const STORAGE_KEY = 'fluvity-theme-mode';

function getSystemTheme(): ResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getStoredMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
  if (saved && (saved === 'dark' || saved === 'light' || saved === 'system')) {
    return saved;
  }
  return 'system';
}

interface ThemeState {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  initialize: () => () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: getStoredMode(),
  resolvedTheme: getStoredMode() === 'system' ? getSystemTheme() : (getStoredMode() as ResolvedTheme),

  setMode: (mode: ThemeMode) => {
    localStorage.setItem(STORAGE_KEY, mode);
    const resolvedTheme = mode === 'system' ? getSystemTheme() : mode;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    set({ mode, resolvedTheme });
  },

  initialize: () => {
    const initialMode = getStoredMode();
    const resolvedTheme = initialMode === 'system' ? getSystemTheme() : initialMode;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    set({ mode: initialMode, resolvedTheme });

    if (typeof window === 'undefined' || !window.matchMedia) {
      return () => {};
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (get().mode === 'system') {
        const newResolved: ResolvedTheme = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newResolved);
        set({ resolvedTheme: newResolved });
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  },
}));
