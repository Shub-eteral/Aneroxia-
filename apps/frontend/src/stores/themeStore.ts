import { create } from 'zustand';

export type HealingEnvironment = 
  | 'forest' | 'rain' | 'ocean' | 'mountain' | 'night-sky';

interface ThemeState {
  environment: HealingEnvironment;
  setEnvironment: (env: HealingEnvironment) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  environment: 'forest',
  setEnvironment: (environment) => set({ environment })
}));