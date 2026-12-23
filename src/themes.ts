import type { ComponentType } from 'react';

export type ThemeId = 'default' | 'transformers' | 'spongebob' | 'doraemon';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  isDark: boolean;
  rateLabel: string;
}

export const THEME_STORAGE_KEY = 'jurnal_jajan_theme_v1';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'default',
    name: 'Modern Minimal',
    subtitle: 'Bersih, cerah & elegan',
    swatches: ['#F4F6FB', '#2563EB', '#059669'],
    isDark: false,
    rateLabel: 'Patokan otomatis',
  },
  {
    id: 'transformers',
    name: 'Transformers',
    subtitle: 'Cybertron gelap & energi merah-biru',
    swatches: ['#0B1120', '#EF4444', '#38BDF8'],
    isDark: true,
    rateLabel: 'Mode Energon',
  },
  {
    id: 'spongebob',
    name: 'SpongeBob',
    subtitle: 'Kuning ceria & gelembung Bikini Bottom',
    swatches: ['#E0F7FF', '#FACC15', '#0284C7'],
    isDark: false,
    rateLabel: 'Mode Krusty',
  },
  {
    id: 'doraemon',
    name: 'Doraemon',
    subtitle: 'Biru langit, lonceng emas & baling-baling',
    swatches: ['#EAF6FF', '#0096D6', '#E53935'],
    isDark: false,
    rateLabel: 'Mode Kantong Ajaib',
  },
];

export function getThemeDefinition(id: ThemeId): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function loadSavedTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'transformers' || raw === 'spongebob' || raw === 'doraemon' || raw === 'default') {
      return raw;
    }
  } catch {
    // Ignore storage error
  }
  return 'default';
}

export function saveTheme(id: ThemeId): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {
    // Ignore storage error
  }
}

export type ThemeIconProps = {
  className?: string;
  size?: number;
};

export type ThemeIconComponent = ComponentType<ThemeIconProps>;
