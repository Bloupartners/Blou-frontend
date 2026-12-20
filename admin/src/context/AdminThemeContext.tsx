import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AdminThemeContext, type AdminThemeContextValue } from './adminThemeCore';
import {
  ADMIN_THEMES,
  getThemeDefinition,
  readThemeConfig,
  writeThemeConfig,
  type AdminThemeConfig,
  type AdminThemeDefinition,
  type AdminThemeId,
} from '../utils/themeStorage';

function applyThemeToDocument(theme: AdminThemeDefinition): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme.id);
  root.removeAttribute('data-admin-theme');
  root.style.colorScheme = theme.mode;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.metaThemeColor);
  }
}

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AdminThemeConfig>(() => {
    const initial = readThemeConfig();
    applyThemeToDocument(getThemeDefinition(initial.activeThemeId));
    return initial;
  });

  const activeTheme = useMemo(
    () => getThemeDefinition(config.activeThemeId),
    [config.activeThemeId]
  );

  useEffect(() => {
    writeThemeConfig(config);
  }, [config]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
  }, [activeTheme]);

  const setActiveTheme = useCallback((themeId: AdminThemeId) => {
    const next = getThemeDefinition(themeId);
    applyThemeToDocument(next);
    setConfig({ activeThemeId: next.id });
  }, []);

  const value = useMemo<AdminThemeContextValue>(
    () => ({
      config,
      themes: ADMIN_THEMES,
      activeTheme,
      setActiveTheme,
    }),
    [config, activeTheme, setActiveTheme]
  );

  return <AdminThemeContext.Provider value={value}>{children}</AdminThemeContext.Provider>;
}
