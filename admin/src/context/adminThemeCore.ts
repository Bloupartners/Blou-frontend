import { createContext, useContext } from 'react';
import type {
  AdminThemeConfig,
  AdminThemeDefinition,
  AdminThemeId,
} from '../utils/themeStorage';

export interface AdminThemeContextValue {
  config: AdminThemeConfig;
  themes: AdminThemeDefinition[];
  activeTheme: AdminThemeDefinition;
  setActiveTheme: (themeId: AdminThemeId) => void;
}

export const AdminThemeContext = createContext<AdminThemeContextValue | undefined>(undefined);

export function useAdminTheme(): AdminThemeContextValue {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error('useAdminTheme must be used inside AdminThemeProvider');
  }
  return ctx;
}
