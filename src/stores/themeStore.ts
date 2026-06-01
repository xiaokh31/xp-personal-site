import { create } from 'zustand';
import type { ThemeId } from '../types';

const STORAGE_KEY = 'xp-personal-site-theme';

export const THEME_LABELS: Record<ThemeId, string> = {
  luna: 'Windows XP Luna',
  classic: 'Windows Classic'
};

function readInitialTheme(): ThemeId {
  if (typeof window === 'undefined') {
    return 'luna';
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'classic' || stored === 'luna' ? stored : 'luna';
}

interface ThemeStore {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  reset: () => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: readInitialTheme(),

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, theme);
    }
    set({ theme });
  },

  toggleTheme: () => {
    get().setTheme(get().theme === 'luna' ? 'classic' : 'luna');
  },

  reset: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    set({ theme: 'luna' });
  }
}));
