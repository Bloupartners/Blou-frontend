import { createContext, useContext } from 'react';
import type {
  AdminThemeConfig,
  AdminThemeDefinition,
  AdminThemeId,
  ThemeBackgroundMap,
} from '../utils/themeStorage';

export interface AdminThemeContextValue {
  config: AdminThemeConfig;
  themes: AdminThemeDefinition[];
  activeTheme: AdminThemeDefinition;
  backgrounds: ThemeBackgroundMap;
  activeBackgroundUrl: string | undefined;
  setActiveTheme: (themeId: AdminThemeId) => void;
  setOverlayOpacity: (opacity: number) => void;
  setGlassBlur: (blur: number) => void;
  uploadThemeBackground: (
    themeId: AdminThemeId,
    file: File
  ) => Promise<{ ok: boolean; message?: string }>;
  removeThemeBackground: (themeId: AdminThemeId) => Promise<void>;
}

export const AdminThemeContext = createContext<AdminThemeContextValue | undefined>(undefined);

export function useAdminTheme(): AdminThemeContextValue {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error('useAdminTheme must be used inside AdminThemeProvider');
  }
  return ctx;
}
