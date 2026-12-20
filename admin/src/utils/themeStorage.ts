import blackWavesImg from '../assets/wallpapers/theme-1-black-waves.jpg';
import lakeOliveImg from '../assets/wallpapers/theme-2-lake-olive.jpg';
import aluminiumImg from '../assets/wallpapers/theme-3-aluminium.jpg';
import blueRibbonsImg from '../assets/wallpapers/theme-4-blue-ribbons.jpg';

export type AdminThemeId = 'option-1' | 'option-2' | 'option-3' | 'option-4';

export interface AdminThemeDefinition {
  id: AdminThemeId;
  label: string;
  name: string;
  mode: 'light' | 'dark';
  swatch: string;
  secondarySwatch: string;
  accent: string;
  accentInk: string;
  wallpaperUrl: string;
  metaThemeColor: string;
  description: string;
}

export interface AdminThemeConfig {
  activeThemeId: AdminThemeId;
}

export const THEME_CONFIG_STORAGE_KEY = 'blou.admin.themeConfig.v1';

export const ADMIN_THEMES: AdminThemeDefinition[] = [
  {
    id: 'option-1',
    label: 'Option 1',
    name: 'Dark · Black Waves',
    mode: 'dark',
    swatch: '#FE88A7',
    secondarySwatch: '#111318',
    accent: '#FE88A7',
    accentInk: '#1A070E',
    wallpaperUrl: blackWavesImg,
    metaThemeColor: '#08090B',
    description: 'Dark surfaces with salmon pink accent',
  },
  {
    id: 'option-2',
    label: 'Option 2',
    name: 'Light · Coastal Olive',
    mode: 'light',
    swatch: '#1D63DC',
    secondarySwatch: '#FCE4EC',
    accent: '#1D63DC',
    accentInk: '#FFFFFF',
    wallpaperUrl: lakeOliveImg,
    metaThemeColor: '#F6F8FC',
    description: 'Bright surfaces with blue & light pink',
  },
  {
    id: 'option-3',
    label: 'Option 3',
    name: 'Dark · Aluminium Gold',
    mode: 'dark',
    swatch: '#E5B94E',
    secondarySwatch: '#E8D9BE',
    accent: '#E5B94E',
    accentInk: '#120E04',
    wallpaperUrl: aluminiumImg,
    metaThemeColor: '#090C16',
    description: 'Dark surfaces with gold & beige accents',
  },
  {
    id: 'option-4',
    label: 'Option 4',
    name: 'Dark Blue · Ribbons',
    mode: 'dark',
    swatch: '#4DA3FF',
    secondarySwatch: '#0B1B3E',
    accent: '#4DA3FF',
    accentInk: '#041229',
    wallpaperUrl: blueRibbonsImg,
    metaThemeColor: '#06132E',
    description: 'Deep blue surfaces with bright blue accent',
  },
];

export const DEFAULT_THEME_CONFIG: AdminThemeConfig = {
  activeThemeId: 'option-1',
};

const VALID_THEME_IDS = new Set<string>(ADMIN_THEMES.map((t) => t.id));

export function isAdminThemeId(value: unknown): value is AdminThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value);
}

export function getThemeDefinition(id: AdminThemeId): AdminThemeDefinition {
  return ADMIN_THEMES.find((t) => t.id === id) || ADMIN_THEMES[0];
}

export function readThemeConfig(): AdminThemeConfig {
  if (typeof window === 'undefined') return DEFAULT_THEME_CONFIG;
  try {
    const raw = window.localStorage.getItem(THEME_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AdminThemeConfig>;
    return {
      activeThemeId: isAdminThemeId(parsed.activeThemeId)
        ? parsed.activeThemeId
        : DEFAULT_THEME_CONFIG.activeThemeId,
    };
  } catch {
    return DEFAULT_THEME_CONFIG;
  }
}

export function writeThemeConfig(config: AdminThemeConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
