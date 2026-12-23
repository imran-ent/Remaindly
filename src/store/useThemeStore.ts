import { create } from 'zustand';

export type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: (currentIsDark?: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => set({ preference }),
  toggleTheme: (currentIsDark) =>
    set((state) => {
      const isDark =
        currentIsDark !== undefined
          ? currentIsDark
          : state.preference === 'dark';
      return { preference: isDark ? 'light' : 'dark' };
    }),
}));
