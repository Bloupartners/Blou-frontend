import { useEffect, useState, type ChangeEvent } from 'react';
import { useAdminTheme } from '../context/adminThemeCore';
import type { AdminThemeId } from '../utils/themeStorage';

interface ThemePickerDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ThemePickerDrawer({ open, onClose }: ThemePickerDrawerProps) {
  const {
    config,
    themes,
    activeTheme,
    backgrounds,
    activeBackgroundUrl,
    setActiveTheme,
    setOverlayOpacity,
    setGlassBlur,
    uploadThemeBackground,
    removeThemeBackground,
  } = useAdminTheme();

  const [notice, setNotice] = useState<string>('');
  const [busyThemeId, setBusyThemeId] = useState<AdminThemeId | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleFileSelect(themeId: AdminThemeId, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusyThemeId(themeId);
    const res = await uploadThemeBackground(themeId, file);
    setBusyThemeId(null);
    setNotice(res.message || (res.ok ? 'Background updated.' : 'Upload failed.'));
  }

  const uploadedCount = themes.filter((t) => Boolean(backgrounds[t.id])).length;

  return (
    <div
      className="adm-theme-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="adm-theme-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-theme-drawer-title"
      >
        <header className="adm-theme-drawer__head">
          <div>
            <p className="adm-eyebrow">ADMIN WORKSPACE STUDIO</p>
            <h2 id="adm-theme-drawer-title" className="adm-theme-drawer__title">
              Theme Picker &amp; Wallpapers
            </h2>
            <p className="adm-theme-drawer__sub">
              10 curated color themes with dedicated custom background images ({uploadedCount}/10
              backgrounds uploaded).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme picker"
            className="adm-icon-circle"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {/* Active Theme Studio Preview */}
        <div className="adm-theme-studio">
          <div
            className="adm-theme-preview"
            style={{
              backgroundImage: activeBackgroundUrl
                ? `url(${activeBackgroundUrl})`
                : activeTheme.heroGradient,
            }}
          >
            <div
              className="adm-theme-preview__scrim"
              style={{
                opacity: activeBackgroundUrl ? config.overlayOpacity : 0.16,
                backgroundColor: activeTheme.mode === 'light' ? '#F8FAFC' : '#06080B',
              }}
            />
            <div className="adm-theme-preview__content">
              <span
                className="adm-theme-badge-pill"
                style={{
                  backgroundColor: activeTheme.accent,
                  color: activeTheme.accentInk,
                }}
              >
                Active · {activeTheme.name}
              </span>
              <strong>{activeTheme.description}</strong>
              <span>
                {activeBackgroundUrl
                  ? 'Custom wallpaper active behind frosted panels'
                  : 'Upload a custom wallpaper below for this theme'}
              </span>
            </div>
          </div>

          <div className="adm-theme-controls">
            <div className="adm-theme-sliders">
              <label className="adm-slider-field">
                <div className="adm-slider-field__top">
                  <span>Background dim overlay</span>
                  <strong className="adm-num">{Math.round(config.overlayOpacity * 100)}%</strong>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={0.95}
                  step={0.05}
                  value={config.overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                />
              </label>

              <label className="adm-slider-field">
                <div className="adm-slider-field__top">
                  <span>Frosted glass blur</span>
                  <strong className="adm-num">{config.glassBlur}px</strong>
                </div>
                <input
                  type="range"
                  min={4}
                  max={32}
                  step={2}
                  value={config.glassBlur}
                  onChange={(e) => setGlassBlur(Number(e.target.value))}
                />
              </label>
            </div>

            <div className="adm-theme-active-actions">
              <label className="adm-accent-btn adm-theme-upload-label">
                <input
                  type="file"
                  accept="image/*"
                  aria-label={`Upload background for active ${activeTheme.name} theme`}
                  onChange={(e) => handleFileSelect(activeTheme.id, e)}
                  className="adm-sr-file"
                />
                {busyThemeId === activeTheme.id
                  ? 'Processing…'
                  : `Upload ${activeTheme.name} background`}
              </label>

              {activeBackgroundUrl && (
                <button
                  type="button"
                  onClick={async () => {
                    await removeThemeBackground(activeTheme.id);
                    setNotice(`Removed custom background for ${activeTheme.name}.`);
                  }}
                  className="adm-glass-btn"
                >
                  Remove wallpaper
                </button>
              )}
            </div>

            {notice && (
              <p className="adm-theme-notice" role="status" aria-live="polite">
                {notice}
              </p>
            )}
          </div>
        </div>

        {/* 10 Themes Grid */}
        <div className="adm-theme-grid-head">
          <h3>All 10 Themes &amp; Per-Theme Backgrounds</h3>
          <span>Click a theme to activate, or upload its dedicated background image</span>
        </div>

        <div className="adm-theme-grid">
          {themes.map((theme) => {
            const isSelected = theme.id === activeTheme.id;
            const bgUrl = backgrounds[theme.id];
            return (
              <article
                key={theme.id}
                className={`adm-theme-card ${isSelected ? 'adm-theme-card--active' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTheme(theme.id)}
                  className="adm-theme-card__select"
                  aria-pressed={isSelected}
                  aria-label={`Select ${theme.name} theme`}
                >
                  <span
                    className="adm-theme-card__swatch"
                    style={{
                      backgroundImage: bgUrl ? `url(${bgUrl})` : theme.heroGradient,
                    }}
                  >
                    <span
                      className="adm-theme-card__dot"
                      style={{ backgroundColor: theme.swatch }}
                      aria-hidden="true"
                    />
                    {bgUrl && <span className="adm-theme-card__bg-tag">BG set</span>}
                  </span>

                  <span className="adm-theme-card__meta">
                    <strong>{theme.name}</strong>
                    <small>{isSelected ? 'Active theme' : theme.description}</small>
                  </span>
                </button>

                <div className="adm-theme-card__foot">
                  <label className="adm-theme-mini-upload">
                    <input
                      type="file"
                      accept="image/*"
                      aria-label={`Upload background image for ${theme.name}`}
                      onChange={(e) => handleFileSelect(theme.id, e)}
                      className="adm-sr-file"
                    />
                    {busyThemeId === theme.id ? 'Saving…' : bgUrl ? 'Change BG' : 'Upload BG'}
                  </label>

                  {bgUrl && (
                    <button
                      type="button"
                      onClick={async () => {
                        await removeThemeBackground(theme.id);
                        setNotice(`Cleared ${theme.name} background.`);
                      }}
                      className="adm-theme-mini-clear"
                      aria-label={`Clear background for ${theme.name}`}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
