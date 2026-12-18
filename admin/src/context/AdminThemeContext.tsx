import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AdminThemeContext, type AdminThemeContextValue } from './adminThemeCore';
import {
  ADMIN_THEMES,
  deleteThemeBackground,
  getThemeDefinition,
  loadAllThemeBackgrounds,
  processThemeBackgroundFile,
  readThemeConfig,
  saveThemeBackground,
  writeThemeConfig,
  type AdminThemeConfig,
  type AdminThemeId,
  type ThemeBackgroundMap,
} from '../utils/themeStorage';

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AdminThemeConfig>(readThemeConfig);
  const [backgrounds, setBackgrounds] = useState<ThemeBackgroundMap>({});

  useEffect(() => {
    let cancelled = false;
    loadAllThemeBackgrounds().then((loaded) => {
      if (!cancelled) {
        setBackgrounds(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    writeThemeConfig(config);
  }, [config]);

  const activeTheme = useMemo(
    () => getThemeDefinition(config.activeThemeId),
    [config.activeThemeId]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-admin-theme', activeTheme.id);
    document.documentElement.style.colorScheme = activeTheme.mode;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        activeTheme.mode === 'light' ? '#F3F5F8' : '#080A0D'
      );
    }
  }, [activeTheme]);

  const setActiveTheme = useCallback((themeId: AdminThemeId) => {
    setConfig((prev) => ({ ...prev, activeThemeId: themeId }));
  }, []);

  const setOverlayOpacity = useCallback((opacity: number) => {
    const clamped = Math.min(0.95, Math.max(0.25, opacity));
    setConfig((prev) => ({ ...prev, overlayOpacity: clamped }));
  }, []);

  const setGlassBlur = useCallback((blur: number) => {
    const clamped = Math.min(32, Math.max(4, blur));
    setConfig((prev) => ({ ...prev, glassBlur: clamped }));
  }, []);

  const uploadThemeBackground = useCallback(async (themeId: AdminThemeId, file: File) => {
    try {
      const processed = await processThemeBackgroundFile(file);
      await saveThemeBackground(themeId, processed);
      setBackgrounds((prev) => ({ ...prev, [themeId]: processed }));
      return { ok: true, message: 'Background saved for this theme.' };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Could not save background image.',
      };
    }
  }, []);

  const removeThemeBackground = useCallback(async (themeId: AdminThemeId) => {
    await deleteThemeBackground(themeId);
    setBackgrounds((prev) => {
      const next = { ...prev };
      delete next[themeId];
      return next;
    });
  }, []);

  const activeBackgroundUrl = backgrounds[config.activeThemeId];

  const value = useMemo<AdminThemeContextValue>(
    () => ({
      config,
      themes: ADMIN_THEMES,
      activeTheme,
      backgrounds,
      activeBackgroundUrl,
      setActiveTheme,
      setOverlayOpacity,
      setGlassBlur,
      uploadThemeBackground,
      removeThemeBackground,
    }),
    [
      config,
      activeTheme,
      backgrounds,
      activeBackgroundUrl,
      setActiveTheme,
      setOverlayOpacity,
      setGlassBlur,
      uploadThemeBackground,
      removeThemeBackground,
    ]
  );

  return <AdminThemeContext.Provider value={value}>{children}</AdminThemeContext.Provider>;
}
